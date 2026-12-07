import { and, desc, eq, gte, ilike, isNull, lte, or } from "drizzle-orm";

import { toOffset } from "@/core/schemas/query";
import { db } from "@/db";
import { budgets } from "@/db/schemas";

import type { ListBudgetsQuery, UpdateBudgetInput } from "./budgets.schema";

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
};
