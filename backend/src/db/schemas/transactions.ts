import { sql } from "drizzle-orm";
import {
	char,
	check,
	index,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

import { TRANSACTION_TYPES } from "@/config/constants";
import { softDelete, timestamps } from "@/lib/schema-helper";

import { user } from "./auth";
import { categories } from "./categories";
import { currencies } from "./currencies";
import { wallets } from "./wallets";

export const transactionTypeEnum = pgEnum(
	"transaction_type",
	TRANSACTION_TYPES,
);

export const transactions = pgTable(
	"transactions",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		no: text("no").notNull(),
		type: transactionTypeEnum("type").notNull(),
		walletId: uuid("wallet_id")
			.notNull()
			.references(() => wallets.id, { onDelete: "restrict" }),
		destinationWalletId: uuid("destination_wallet_id").references(
			() => wallets.id,
			{ onDelete: "restrict" },
		),
		// null for transfers
		categoryId: uuid("category_id").references(() => categories.id, {
			onDelete: "restrict",
		}),
		// type sets the direction, so amount is always positive
		amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
		currency: char("currency", { length: 3 })
			.notNull()
			.references(() => currencies.code),
		// what actually arrived in the destination wallet (e.g. USD -> KHR at the money changer's rate)
		destinationAmount: numeric("destination_amount", {
			precision: 14,
			scale: 2,
		}),
		// rate from currency to the user's base currency; 1 when they match
		exchangeRate: numeric("exchange_rate", {
			precision: 18,
			scale: 8,
		}).notNull(),
		// amount in base currency at transaction time; snapshot so reports don't drift with rates
		baseAmount: numeric("base_amount", { precision: 14, scale: 4 }).notNull(),
		note: text("note"),
		occurredAt: timestamp("occurred_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		...timestamps,
		...softDelete,
	},
	(t) => [
		index("transactions_user_id_occurred_at_idx").on(
			t.userId,
			t.occurredAt.desc(),
		),
		index("transactions_wallet_id_idx").on(t.walletId),
		index("transactions_destination_wallet_id_idx").on(t.destinationWalletId),
		index("transactions_category_id_idx").on(t.categoryId),
		uniqueIndex("transactions_user_id_no_uq").on(t.userId, t.no),
		check(
			"transactions_amounts_positive",
			sql`${t.amount} > 0 AND ${t.baseAmount} > 0 AND ${t.exchangeRate} > 0 AND (${t.destinationAmount} IS NULL OR ${t.destinationAmount} > 0)`,
		),
		check(
			"transactions_transfer_shape",
			sql`(${t.type} = 'transfer' AND ${t.destinationWalletId} IS NOT NULL AND ${t.destinationAmount} IS NOT NULL AND ${t.categoryId} IS NULL)
			OR (${t.type} <> 'transfer' AND ${t.destinationWalletId} IS NULL AND ${t.destinationAmount} IS NULL AND ${t.categoryId} IS NOT NULL)`,
		),
		check(
			"transactions_not_same_wallet",
			sql`${t.destinationWalletId} <> ${t.walletId}`,
		),
	],
);
