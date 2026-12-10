import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createCategory } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const names = async (query = "") => {
	const res = await user.request(`/api/categories${query}`);
	expect(res.status).toBe(200);
	return (await res.json()).data.map((c: { name: string }) => c.name);
};

describe("GET /api/categories", () => {
	test("filters by type", async () => {
		expect(await names("?type=income")).toEqual([
			"Freelance",
			"Investment",
			"Salary",
		]);
	});

	test("hides archived categories unless asked", async () => {
		await createCategory(user.userId, {
			name: "Old",
			type: "income",
			isArchived: true,
		});

		expect(await names("?type=income")).not.toContain("Old");
		expect(await names("?type=income&includeArchived=true")).toContain("Old");
	});
});
