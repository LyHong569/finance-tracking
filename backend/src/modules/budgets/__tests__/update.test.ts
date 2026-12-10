import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createBudget } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const patch = (id: string, body: unknown) =>
	user.request(`/api/budgets/${id}`, { method: "PATCH", body });

describe("PATCH /api/budgets/:id", () => {
	test("updates only the fields sent", async () => {
		const budget = await createBudget(user.userId, {
			name: "Food",
			amount: "300",
		});

		const res = await patch(budget.id, { amount: 450 });

		expect((await res.json()).data).toMatchObject({
			name: "Food",
			amount: "450.00",
		});
	});

	test("rejects an endDate before the stored startDate with 400, not a DB error", async () => {
		const budget = await createBudget(user.userId, { startDate: "2026-06-01" });

		const res = await patch(budget.id, { endDate: "2026-05-01" });

		expect(res.status).toBe(400);
		expect((await res.json()).error.code).toBe("INVALID_DATE_RANGE");
	});

	test("switching to custom requires an endDate", async () => {
		const budget = await createBudget(user.userId, { period: "monthly" });

		const res = await patch(budget.id, { period: "custom" });

		expect((await res.json()).error.code).toBe("INVALID_DATE_RANGE");
	});

	test("returns 404 for another user's budget", async () => {
		const other = await signIn();
		const theirs = await createBudget(other.userId);

		expect((await patch(theirs.id, { name: "mine" })).status).toBe(404);
	});
});
