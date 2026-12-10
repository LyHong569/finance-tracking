import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createCategory } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const post = (body: unknown) =>
	user.request("/api/categories", { method: "POST", body });

describe("POST /api/categories", () => {
	test("creates a subcategory under a top-level parent of the same type", async () => {
		const parent = await createCategory(user.userId, { type: "expense" });

		const res = await post({
			name: "Coffee",
			type: "expense",
			parentId: parent.id,
		});

		expect(res.status).toBe(201);
		expect((await res.json()).data).toMatchObject({ parentId: parent.id });
	});

	test("rejects a parent of a different type", async () => {
		const parent = await createCategory(user.userId, { type: "income" });

		const res = await post({
			name: "Coffee",
			type: "expense",
			parentId: parent.id,
		});

		expect((await res.json()).error.code).toBe("INVALID_PARENT_CATEGORY");
	});

	test("rejects nesting deeper than one level", async () => {
		const top = await createCategory(user.userId);
		const child = await createCategory(user.userId, { parentId: top.id });

		const res = await post({
			name: "Grandchild",
			type: "expense",
			parentId: child.id,
		});

		expect((await res.json()).error.code).toBe("INVALID_PARENT_CATEGORY");
	});

	test("duplicate name within a type returns 409", async () => {
		const res = await post({ name: "Salary", type: "income" });

		expect(res.status).toBe(409);
	});
});
