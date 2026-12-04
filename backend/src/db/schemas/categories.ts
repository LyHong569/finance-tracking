import { sql } from "drizzle-orm";
import {
	type AnyPgColumn,
	boolean,
	check,
	index,
	pgEnum,
	pgTable,
	text,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

import { CATEGORY_TYPES } from "@/config/constants";
import { softDelete, timestamps } from "@/lib/schema-helper";

import { user } from "./auth";

export const categoryTypeEnum = pgEnum("category_type", CATEGORY_TYPES);

export const categories = pgTable(
	"categories",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		// child must have the same type as its parent; enforced in the service layer
		parentId: uuid("parent_id").references((): AnyPgColumn => categories.id, {
			onDelete: "restrict",
		}),
		name: text("name").notNull(),
		type: categoryTypeEnum("type").notNull(),
		// app-defined keys (e.g. "food", "red"); frontend maps them to Tabler icons / theme colors
		icon: text("icon"),
		color: text("color"),
		isArchived: boolean("is_archived").notNull().default(false),
		...timestamps,
		...softDelete,
	},
	(t) => [
		index("categories_user_id_idx").on(t.userId),
		index("categories_parent_id_idx").on(t.parentId),
		uniqueIndex("categories_user_id_type_name_uq")
			.on(t.userId, t.type, t.name)
			.where(sql`${t.deletedAt} IS NULL`),
		check("categories_not_own_parent", sql`${t.parentId} <> ${t.id}`),
	],
);
