import {
	and,
	desc,
	eq,
	gte,
	ilike,
	isNull,
	lt,
	lte,
	or,
	sql,
} from "drizzle-orm";

import { toOffset } from "@/core/schemas/query";
import { db } from "@/db";
import { budgets, categories, transactions } from "@/db/schemas";

import { addDaysIso, type RecurringBudgetPeriod } from "./budgets.period";
import type { ListBudgetsQuery, UpdateBudgetInput } from "./budgets.schema";

const DATE_TRUNC_UNIT: Record<RecurringBudgetPeriod, string> = {
	weekly: "week",
	monthly: "month",
	yearly: "year",
};

const owned = (userId: string, id?: string) =>
	and(
		eq(budgets.userId, userId),
		isNull(budgets.deletedAt),
		id ? eq(budgets.id, id) : undefined,
	);

const buildFilters = (userId: string, q: ListBudgetsQuery) =>
	and(
		owned(userId),
		q.categoryId ? eq(budgets.categoryId, q.categoryId) : undefined,
		q.period ? eq(budgets.period, q.period) : undefined,
		q.to ? lte(budgets.startDate, q.to) : undefined,
		q.from
			? or(isNull(budgets.endDate), gte(budgets.endDate, q.from))
			: undefined,
		q.search ? ilike(budgets.name, `%${q.search}%`) : undefined,
	);

export const budgetRepository = {
	async findMany(userId: string, q: ListBudgetsQuery) {
		const where = buildFilters(userId, q);

		const [rows, total] = await Promise.all([
			db
				.select()
				.from(budgets)
				.where(where)
				.orderBy(desc(budgets.startDate), desc(budgets.id))
				.limit(q.limit)
				.offset(toOffset(q)),
			db.$count(budgets, where),
		]);

		return { rows, total };
	},

	findById: (userId: string, id: string) =>
		db
			.select()
			.from(budgets)
			.where(owned(userId, id))
			.then((r) => r[0]),

	create: (values: typeof budgets.$inferInsert) =>
		db
			.insert(budgets)
			.values(values)
			.returning()
			.then((r) => r[0]),

	update: (userId: string, id: string, input: UpdateBudgetInput) =>
		db
			.update(budgets)
			.set(input)
			.where(owned(userId, id))
			.returning()
			.then((r) => r[0]),

	softDelete: (userId: string, id: string) =>
		db
			.update(budgets)
			.set({ deletedAt: new Date() })
			.where(owned(userId, id))
			.returning({ id: budgets.id })
			.then((r) => r[0]),

	sumExpenseSpent: async (
		userId: string,
		categoryId: string | null,
		startDate: string,
		endDate: string,
	): Promise<string> => {
		const start = new Date(`${startDate}T00:00:00.000Z`);
		const endExclusive = new Date(`${addDaysIso(endDate, 1)}T00:00:00.000Z`);

		const [row] = await db
			.select({
				total: sql<string>`coalesce(sum(${transactions.baseAmount}), 0)::numeric(14,2)::text`,
			})
			.from(transactions)
			.leftJoin(categories, eq(transactions.categoryId, categories.id))
			.where(
				and(
					eq(transactions.userId, userId),
					eq(transactions.type, "expense"),
					isNull(transactions.deletedAt),
					categoryId
						? or(
								eq(transactions.categoryId, categoryId),
								eq(categories.parentId, categoryId),
							)
						: undefined,
					gte(transactions.createdAt, start),
					lt(transactions.createdAt, endExclusive),
				),
			);

		return row?.total ?? "0.00";
	},

	sumExpenseByPeriod: async (
		userId: string,
		categoryId: string | null,
		period: RecurringBudgetPeriod,
		startDate: string,
		endDate: string,
	): Promise<Map<string, string>> => {
		const unit = DATE_TRUNC_UNIT[period];
		const start = new Date(`${startDate}T00:00:00.000Z`);
		const endExclusive = new Date(`${addDaysIso(endDate, 1)}T00:00:00.000Z`);
		const bucket = sql<string>`date_trunc(${sql.raw(`'${unit}'`)}, ${transactions.createdAt} AT TIME ZONE 'UTC')::date::text`;

		const rows = await db
			.select({
				bucket,
				total: sql<string>`coalesce(sum(${transactions.baseAmount}), 0)::numeric(14,2)::text`,
			})
			.from(transactions)
			.leftJoin(categories, eq(transactions.categoryId, categories.id))
			.where(
				and(
					eq(transactions.userId, userId),
					eq(transactions.type, "expense"),
					isNull(transactions.deletedAt),
					categoryId
						? or(
								eq(transactions.categoryId, categoryId),
								eq(categories.parentId, categoryId),
							)
						: undefined,
					gte(transactions.createdAt, start),
					lt(transactions.createdAt, endExclusive),
				),
			)
			.groupBy(bucket);

		return new Map(rows.map((r) => [r.bucket, r.total]));
	},
};
