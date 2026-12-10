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
	user.request("/api/budgets", { method: "POST", body });
const base = {
	name: "Food",
	amount: 300,
	period: "monthly",
	startDate: "2026-01-01",
};

describe("POST /api/budgets", () => {
	test("creates an overall budget without a category", async () => {
		const res = await post(base);

		expect(res.status).toBe(201);
		expect((await res.json()).data).toMatchObject({
			name: "Food",
			amount: "300.00",
			endDate: null,
		});
	});

	test("creates a budget for an expense category", async () => {
		const category = await createCategory(user.userId, { type: "expense" });

		expect((await post({ ...base, categoryId: category.id })).status).toBe(201);
	});

	test("rejects an income category", async () => {
		const income = await createCategory(user.userId, { type: "income" });

		const res = await post({ ...base, categoryId: income.id });

		expect((await res.json()).error.code).toBe("INVALID_CATEGORY");
	});

	test("rejects another user's category", async () => {
		const other = await signIn();
		const theirs = await createCategory(other.userId);

		const res = await post({ ...base, categoryId: theirs.id });

		expect((await res.json()).error.code).toBe("INVALID_CATEGORY");
	});
});
