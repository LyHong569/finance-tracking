import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createCategory } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const remove = (id: string) =>
	user.request(`/api/categories/${id}`, { method: "DELETE" });

describe("DELETE /api/categories/:id", () => {
	test("soft-deletes, then the category is gone", async () => {
		const category = await createCategory(user.userId);

		expect((await remove(category.id)).status).toBe(204);
		expect((await user.request(`/api/categories/${category.id}`)).status).toBe(
			404,
		);
	});

	test("refuses while it has subcategories", async () => {
		const parent = await createCategory(user.userId);
		await createCategory(user.userId, { parentId: parent.id });

		const res = await remove(parent.id);

		expect(res.status).toBe(409);
		expect((await res.json()).error.code).toBe("CATEGORY_HAS_CHILDREN");
	});
});
