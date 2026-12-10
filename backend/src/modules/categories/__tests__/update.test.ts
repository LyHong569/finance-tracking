import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createCategory } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const patch = (id: string, body: unknown) =>
	user.request(`/api/categories/${id}`, { method: "PATCH", body });

describe("PATCH /api/categories/:id", () => {
	test("moves a category under a parent, then back to top level", async () => {
		const parent = await createCategory(user.userId);
		const category = await createCategory(user.userId);

		expect(
			(await (await patch(category.id, { parentId: parent.id })).json()).data,
		).toMatchObject({ parentId: parent.id });
		expect(
			(await (await patch(category.id, { parentId: null })).json()).data,
		).toMatchObject({ parentId: null });
	});

	test("can't be its own parent", async () => {
		const category = await createCategory(user.userId);

		const res = await patch(category.id, { parentId: category.id });

		expect((await res.json()).error.code).toBe("INVALID_PARENT_CATEGORY");
	});

	test("a category with children can't become a child", async () => {
		const parent = await createCategory(user.userId);
		await createCategory(user.userId, { parentId: parent.id });
		const newParent = await createCategory(user.userId);

		const res = await patch(parent.id, { parentId: newParent.id });

		expect((await res.json()).error.code).toBe("INVALID_PARENT_CATEGORY");
	});
});
