import z from "zod";

import { CATEGORY_TYPES } from "@/config/constants";
import { patchSchema } from "@/core/schemas/patch";

const categoryBase = z.strictObject({
	name: z.string().trim().min(1).max(100),
	type: z.enum(CATEGORY_TYPES),
	parentId: z.uuid().nullable().optional(),
	icon: z.string().trim().max(50).optional(),
	color: z.string().trim().max(50).optional(),
	isArchived: z.boolean().optional(),
});

export const createCategorySchema = categoryBase.omit({ isArchived: true });

export const updateCategorySchema = patchSchema(
	categoryBase.omit({ type: true }),
);

export const listCategoriesQuerySchema = z.object({
	type: z.enum(CATEGORY_TYPES).optional(),
	includeArchived: z.stringbool().default(false),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type ListCategoriesQuery = z.infer<typeof listCategoriesQuerySchema>;
