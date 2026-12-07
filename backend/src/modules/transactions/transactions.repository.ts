import {
	and,
	asc,
	desc,
	eq,
	gte,
	ilike,
	inArray,
	isNull,
	lte,
	or,
	sql,
} from "drizzle-orm";

import { toOffset } from "@/core/schemas/query";
import { db } from "@/db";
import { categories, transactions, wallets } from "@/db/schemas";

import type {
	ListTransactionsQuery,
	UpdateTransactionInput,
} from "./transactions.schema";

type NewTransaction = Omit<typeof transactions.$inferInsert, "baseAmount">;

const sortColumns = {
	createdAt: transactions.createdAt,
	amount: transactions.baseAmount,
};

const owned = (userId: string, id?: string) =>
	and(
		eq(transactions.userId, userId),
		isNull(transactions.deletedAt),
		id ? eq(transactions.id, id) : undefined,
	);

const buildFilters = (userId: string, q: ListTransactionsQuery) =>
	and(
		owned(userId),
		q.type ? eq(transactions.type, q.type) : undefined,
		q.walletId
			? or(
					eq(transactions.walletId, q.walletId),
					eq(transactions.destinationWalletId, q.walletId),
				)
			: undefined,
		q.categoryId ? eq(transactions.categoryId, q.categoryId) : undefined,
		q.from ? gte(transactions.createdAt, q.from) : undefined,
		q.to ? lte(transactions.createdAt, q.to) : undefined,
		q.search
			? or(
					ilike(transactions.note, `%${q.search}%`),
					ilike(transactions.no, `%${q.search}%`),
				)
			: undefined,
	);

export const transactionRepository = {
	async findMany(userId: string, q: ListTransactionsQuery) {
		const where = buildFilters(userId, q);
		const order = q.sortOrder === "asc" ? asc : desc;

		const [rows, total] = await Promise.all([
			db
				.select()
				.from(transactions)
				.where(where)
				.orderBy(order(sortColumns[q.sortBy]), desc(transactions.id))
				.limit(q.limit)
				.offset(toOffset(q)),
			db.$count(transactions, where),
		]);

		return { rows, total };
	},

	findById: (userId: string, id: string) =>
		db
			.select()
			.from(transactions)
			.where(owned(userId, id))
			.then((r) => r[0]),

	create: (values: NewTransaction) =>
		db
			.insert(transactions)
			.values({
				...values,
				baseAmount: sql`${values.amount}::numeric * ${values.exchangeRate}::numeric`,
			})
			.returning()
			.then((r) => r[0]),

	update: (userId: string, id: string, input: UpdateTransactionInput) =>
		db
			.update(transactions)
			.set({
				...input,
				baseAmount: sql`coalesce(${input.amount ?? null}::numeric, ${transactions.amount}) * coalesce(${input.exchangeRate ?? null}::numeric, ${transactions.exchangeRate})`,
			})
			.where(owned(userId, id))
			.returning()
			.then((r) => r[0]),

	softDelete: (userId: string, id: string) =>
		db
			.update(transactions)
			.set({ deletedAt: new Date() })
			.where(owned(userId, id))
			.returning({ id: transactions.id })
			.then((r) => r[0]),

	countOwnedWallets: (userId: string, ids: string[]) =>
		db.$count(
			wallets,
			and(
				eq(wallets.userId, userId),
				inArray(wallets.id, ids),
				isNull(wallets.deletedAt),
			),
		),

	findOwnedCategory: (userId: string, id: string) =>
		db
			.select({ type: categories.type })
			.from(categories)
			.where(
				and(
					eq(categories.userId, userId),
					eq(categories.id, id),
					isNull(categories.deletedAt),
				),
			)
			.then((r) => r[0]),

	findOwnedWallet: (userId: string, id: string) =>
		db
			.select({ id: wallets.id })
			.from(wallets)
			.where(
				and(
					eq(wallets.userId, userId),
					eq(wallets.id, id),
					isNull(wallets.deletedAt),
				),
			)
			.then((r) => r[0]),
};
