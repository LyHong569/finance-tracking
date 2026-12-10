import { and, asc, eq, isNull } from "drizzle-orm";

import { db } from "@/db";
import { categories } from "@/db/schemas";

import type {
	ListCategoriesQuery,
	UpdateCategoryInput,
} from "./categories.schema";

const owned = (userId: string, id?: string) =>
	and(
		eq(categories.userId, userId),
		isNull(categories.deletedAt),
		id ? eq(categories.id, id) : undefined,
	);

export const categoryRepository = {
	findMany: (userId: string, q: ListCategoriesQuery) =>
		db
			.select()
			.from(categories)
			.where(
				and(
					owned(userId),
					q.type ? eq(categories.type, q.type) : undefined,
					q.includeArchived ? undefined : eq(categories.isArchived, false),
				),
			)
			.orderBy(asc(categories.type), asc(categories.name)),

	findById: (userId: string, id: string) =>
		db
			.select()
			.from(categories)
			.where(owned(userId, id))
			.then((r) => r[0]),

	findOwned: (userId: string, id: string) =>
		db
			.select({ type: categories.type, parentId: categories.parentId })
			.from(categories)
			.where(owned(userId, id))
			.then((r) => r[0]),

	countChildren: (userId: string, id: string) =>
		db.$count(categories, and(owned(userId), eq(categories.parentId, id))),

	create: (values: typeof categories.$inferInsert) =>
		db
			.insert(categories)
			.values(values)
			.returning()
			.then((r) => r[0]),

	update: (userId: string, id: string, input: UpdateCategoryInput) =>
		db
			.update(categories)
			.set(input)
			.where(owned(userId, id))
			.returning()
			.then((r) => r[0]),

	softDelete: (userId: string, id: string) =>
		db
			.update(categories)
			.set({ deletedAt: new Date() })
			.where(owned(userId, id))
			.returning({ id: categories.id })
			.then((r) => r[0]),
};
