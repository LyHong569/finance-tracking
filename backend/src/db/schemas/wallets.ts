import { sql } from "drizzle-orm";
import {
	boolean,
	char,
	index,
	numeric,
	pgEnum,
	pgTable,
	text,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

import { WALLET_TYPES } from "@/config/constants";
import { softDelete, timestamps } from "@/lib/schema-helper";

import { user } from "./auth";
import { currencies } from "./currencies";

export const walletTypeEnum = pgEnum("wallet_type", WALLET_TYPES);

export const wallets = pgTable(
	"wallets",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		type: walletTypeEnum("type").notNull(),
		// one currency per wallet: "Cash USD" and "Cash KHR" are separate wallets
		currency: char("currency", { length: 3 })
			.notNull()
			.references(() => currencies.code),
		provider: text("provider"),
		// current balance = opening_balance + transactions; never stored, so it can't drift
		openingBalance: numeric("opening_balance", { precision: 14, scale: 2 })
			.notNull()
			.default("0"),
		isArchived: boolean("is_archived").notNull().default(false),
		...timestamps,
		...softDelete,
	},
	(t) => [
		index("wallets_user_id_idx").on(t.userId),
		uniqueIndex("wallets_user_id_name_uq")
			.on(t.userId, t.name)
			.where(sql`${t.deletedAt} IS NULL`),
	],
);
