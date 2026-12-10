import { eq } from "drizzle-orm";

import { db } from "@/db";
import { userSettings } from "@/db/schemas";
import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";

import { expect, test } from "bun:test";

useTestDb();

test("GET /api/user-settings returns defaults, recreating them if missing", async () => {
	const user = await signIn();
	await db.delete(userSettings).where(eq(userSettings.userId, user.userId));

	const res = await user.request("/api/user-settings");

	expect(res.status).toBe(200);
	expect((await res.json()).data).toMatchObject({
		baseCurrency: "USD",
		timezone: "UTC",
	});
});
