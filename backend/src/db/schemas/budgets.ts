import { sql } from "drizzle-orm";
import {
	check,
	date,
	index,
	numeric,
	pgEnum,
	pgTable,
	text,
	uuid,
} from "drizzle-orm/pg-core";

import { BUDGET_PERIODS } from "@/config/constants";
import { softDelete, timestamps } from "@/db/columns";

import { user } from "./auth";
import { categories } from "./categories";

export const budgetPeriodEnum = pgEnum("budget_period", BUDGET_PERIODS);

export const budgets = pgTable(
	"budgets",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		categoryId: uuid("category_id").references(() => categories.id, {
			onDelete: "restrict",
		}),
		name: text("name").notNull(),
		amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
		period: budgetPeriodEnum("period").notNull(),
		startDate: date("start_date").notNull(),
		endDate: date("end_date"),
		...timestamps,
		...softDelete,
	},
	(t) => [
		index("budgets_user_id_idx").on(t.userId),
		index("budgets_category_id_idx").on(t.categoryId),
		check("budgets_amount_positive", sql`${t.amount} > 0`),
		check(
			"budgets_date_range",
			sql`${t.endDate} IS NULL OR ${t.endDate} >= ${t.startDate}`,
		),
	],
);
