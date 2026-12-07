import { and, desc, eq, lte, or, sql } from "drizzle-orm";

import { toOffset } from "@/core/schemas/query";
import { db } from "@/db";
import { exchangeRates } from "@/db/schemas";

import type {
	ListExchangeRatesQuery,
	UpdateExchangeRateInput,
} from "./exchange-rates.schema";

const owned = (userId: string, id?: string) =>
	and(
		eq(exchangeRates.userId, userId),
		id ? eq(exchangeRates.id, id) : undefined,
	);

export const exchangeRateRepository = {
	async findMany(userId: string, q: ListExchangeRatesQuery) {
		const where = and(
			owned(userId),
			q.baseCode ? eq(exchangeRates.baseCode, q.baseCode) : undefined,
			q.quoteCode ? eq(exchangeRates.quoteCode, q.quoteCode) : undefined,
		);

		const [rows, total] = await Promise.all([
			db
				.select()
				.from(exchangeRates)
				.where(where)
				.orderBy(desc(exchangeRates.effectiveDate), desc(exchangeRates.id))
				.limit(q.limit)
				.offset(toOffset(q)),
			db.$count(exchangeRates, where),
		]);

		return { rows, total };
	},

	findById: (userId: string, id: string) =>
		db
			.select()
			.from(exchangeRates)
			.where(owned(userId, id))
			.then((r) => r[0]),

	findLatest: (userId: string, from: string, to: string, date: string) => {
		const isDirect = and(
			eq(exchangeRates.baseCode, from),
			eq(exchangeRates.quoteCode, to),
		);
		const isInverse = and(
			eq(exchangeRates.baseCode, to),
			eq(exchangeRates.quoteCode, from),
		);

		return db
			.select({
				rate: sql<string>`case when ${isDirect} then ${exchangeRates.rate} else round(1 / ${exchangeRates.rate}, 8) end`,
				effectiveDate: exchangeRates.effectiveDate,
			})
			.from(exchangeRates)
			.where(
				and(
					owned(userId),
					lte(exchangeRates.effectiveDate, date),
					or(isDirect, isInverse),
				),
			)
			.orderBy(desc(exchangeRates.effectiveDate), sql`${isDirect} desc`)
			.limit(1)
			.then((r) => r[0]);
	},

	create: (values: typeof exchangeRates.$inferInsert) =>
		db
			.insert(exchangeRates)
			.values(values)
			.returning()
			.then((r) => r[0]),

	update: (userId: string, id: string, input: UpdateExchangeRateInput) =>
		db
			.update(exchangeRates)
			.set(input)
			.where(owned(userId, id))
			.returning()
			.then((r) => r[0]),

	delete: (userId: string, id: string) =>
		db
			.delete(exchangeRates)
			.where(owned(userId, id))
			.returning({ id: exchangeRates.id })
			.then((r) => r[0]),
};
