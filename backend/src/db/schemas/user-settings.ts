import { char, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { AVAILABLE_CURRENCY_CODES } from "@/config/constants";

import { user } from "./auth";
import { currencies } from "./currencies";

export const userSettings = pgTable("user_settings", {
	userId: text("user_id")
		.primaryKey()
		.references(() => user.id, { onDelete: "cascade" }),
	baseCurrency: char("base_currency", { length: 3 })
		.notNull()
		.default(AVAILABLE_CURRENCY_CODES[0])
		.references(() => currencies.code),
	timezone: text("timezone").notNull().default("UTC"),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date()),
});
