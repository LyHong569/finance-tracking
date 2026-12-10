import { expect, test } from "bun:test";
import { updateCategorySchema } from "../categories.schema";

test("type can't change after creation", () => {
	expect(updateCategorySchema.safeParse({ type: "income" }).success).toBe(
		false,
	);
});

test("parentId can be cleared with null", () => {
	expect(updateCategorySchema.parse({ parentId: null })).toEqual({
		parentId: null,
	});
});
