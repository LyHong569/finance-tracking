import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";

import { expect, test } from "bun:test";

useTestDb();

test("GET /api/currencies lists the seeded currencies", async () => {
	const user = await signIn();

	const res = await user.request("/api/currencies");

	expect((await res.json()).data.map((c: { code: string }) => c.code)).toEqual([
		"KHR",
		"USD",
	]);
});
