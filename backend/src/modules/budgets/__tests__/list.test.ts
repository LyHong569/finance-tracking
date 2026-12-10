import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createBudget } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const names = async (query = "") => {
	const res = await user.request(`/api/budgets${query}`);
	expect(res.status).toBe(200);
	return (await res.json()).data.map((b: { name: string }) => b.name).sort();
};

describe("GET /api/budgets", () => {
	test("from/to returns budgets active in that range", async () => {
		await createBudget(user.userId, {
			name: "ended",
			startDate: "2025-01-01",
			endDate: "2025-06-30",
		});
		await createBudget(user.userId, { name: "open", startDate: "2025-01-01" });
		await createBudget(user.userId, {
			name: "overlaps",
			startDate: "2026-03-01",
			endDate: "2026-03-31",
		});
		await createBudget(user.userId, {
			name: "future",
			startDate: "2027-01-01",
		});

		expect(await names("?from=2026-03-15&to=2026-04-15")).toEqual([
			"open",
			"overlaps",
		]);
	});

	test("hides other users' and deleted budgets", async () => {
		const other = await signIn();
		await createBudget(other.userId, { name: "theirs" });
		await createBudget(user.userId, { name: "deleted", deletedAt: new Date() });
		await createBudget(user.userId, { name: "mine" });

		expect(await names()).toEqual(["mine"]);
	});
});
