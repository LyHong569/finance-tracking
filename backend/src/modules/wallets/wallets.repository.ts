import {
	and,
	asc,
	eq,
	getTableColumns,
	inArray,
	isNull,
	or,
	sql,
} from "drizzle-orm";

import { db } from "@/db";
import { transactions, wallets } from "@/db/schemas";

import type { ListWalletsQuery, UpdateWalletInput } from "./wallets.schema";

const owned = (userId: string, id?: string) =>
	and(
		eq(wallets.userId, userId),
		isNull(wallets.deletedAt),
		id ? eq(wallets.id, id) : undefined,
	);

const balance = sql<string>`${wallets.openingBalance} + coalesce(sum(
	case
		when ${transactions.walletId} = ${wallets.id} and ${transactions.type} = 'income' then ${transactions.amount}
		when ${transactions.walletId} = ${wallets.id} then -${transactions.amount}
		when ${transactions.destinationWalletId} = ${wallets.id} then ${transactions.destinationAmount}
	end
), 0)`;

const selectWithBalance = () =>
	db
		.select({ ...getTableColumns(wallets), balance })
		.from(wallets)
		.leftJoin(
			transactions,
			and(
				or(
					eq(transactions.walletId, wallets.id),
					eq(transactions.destinationWalletId, wallets.id),
				),
				isNull(transactions.deletedAt),
			),
		)
		.groupBy(wallets.id)
		.$dynamic();

export const walletRepository = {
	findMany: (userId: string, q: ListWalletsQuery) =>
		selectWithBalance()
			.where(
				and(
					owned(userId),
					q.includeArchived ? undefined : eq(wallets.isArchived, false),
				),
			)
			.orderBy(asc(wallets.name)),

	findById: (userId: string, id: string) =>
		selectWithBalance()
			.where(owned(userId, id))
			.then((r) => r[0]),

	create: (values: typeof wallets.$inferInsert) =>
		db
			.insert(wallets)
			.values(values)
			.returning({ id: wallets.id })
			.then((r) => r[0]!),

	update: (userId: string, id: string, input: UpdateWalletInput) =>
		db
			.update(wallets)
			.set(input)
			.where(owned(userId, id))
			.returning({ id: wallets.id })
			.then((r) => r[0]),

	softDelete: (userId: string, id: string) =>
		db
			.update(wallets)
			.set({ deletedAt: new Date() })
			.where(owned(userId, id))
			.returning({ id: wallets.id })
			.then((r) => r[0]),

	countOwned: (userId: string, ids: string[]) =>
		db.$count(wallets, and(owned(userId), inArray(wallets.id, ids))),

	findOwned: (userId: string, id: string) =>
		db
			.select({ id: wallets.id, currency: wallets.currency })
			.from(wallets)
			.where(owned(userId, id))
			.then((r) => r[0]),
};
