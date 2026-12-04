import { sql } from "drizzle-orm";
import {
	char,
	check,
	date,
	numeric,
	pgTable,
	smallint,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const currencies = pgTable("currencies", {
	code: char("code", { length: 3 }).primaryKey(), // ISO 4217, e.g. "USD"
	name: text("name").notNull(),
	symbol: text("symbol").notNull(),
	decimals: smallint("decimals").notNull(),
});

export const exchangeRates = pgTable(
	"exchange_rates",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		baseCode: char("base_code", { length: 3 })
			.notNull()
			.references(() => currencies.code),
		quoteCode: char("quote_code", { length: 3 })
			.notNull()
			.references(() => currencies.code),
		rate: numeric("rate", { precision: 18, scale: 8 }).notNull(),
		effectiveDate: date("effective_date").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(t) => [
		uniqueIndex("exchange_rates_user_pair_date_uq").on(
			t.userId,
			t.baseCode,
			t.quoteCode,
			t.effectiveDate,
		),
		check("exchange_rates_rate_positive", sql`${t.rate} > 0`),
		check("exchange_rates_distinct_pair", sql`${t.baseCode} <> ${t.quoteCode}`),
	],
);
