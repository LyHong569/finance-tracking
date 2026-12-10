import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createBudget } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

describe("DELETE /api/budgets/:id", () => {
	test("soft-deletes, then the budget is gone", async () => {
		const budget = await createBudget(user.userId);
		const remove = () =>
			user.request(`/api/budgets/${budget.id}`, { method: "DELETE" });

		expect((await remove()).status).toBe(204);
		expect((await user.request(`/api/budgets/${budget.id}`)).status).toBe(404);
		expect((await remove()).status).toBe(404);
	});
});
