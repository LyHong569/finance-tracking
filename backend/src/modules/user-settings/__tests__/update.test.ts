import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import {
	createCategory,
	createTransaction,
	createWallet,
} from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const patch = (body: unknown) =>
	user.request("/api/user-settings", { method: "PATCH", body });

describe("PATCH /api/user-settings", () => {
	test("updates timezone and base currency", async () => {
		const res = await patch({
			timezone: "Asia/Phnom_Penh",
			baseCurrency: "KHR",
		});

		expect((await res.json()).data).toMatchObject({
			timezone: "Asia/Phnom_Penh",
			baseCurrency: "KHR",
		});
	});

	test("locks base currency once transactions exist", async () => {
		const wallet = await createWallet(user.userId);
		const category = await createCategory(user.userId);
		await createTransaction(user.userId, wallet.id, category.id);

		const res = await patch({ baseCurrency: "KHR" });

		expect(res.status).toBe(409);
		expect((await res.json()).error.code).toBe("BASE_CURRENCY_LOCKED");
		expect((await patch({ timezone: "Asia/Bangkok" })).status).toBe(200);
	});
});
