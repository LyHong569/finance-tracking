import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const post = (body: unknown) =>
	user.request("/api/wallets", { method: "POST", body });

describe("POST /api/wallets", () => {
	test("creates a wallet whose balance starts at the opening balance", async () => {
		const res = await post({
			name: "ABA",
			type: "bank",
			currency: "USD",
			openingBalance: 120,
		});

		expect(res.status).toBe(201);
		expect((await res.json()).data).toMatchObject({
			name: "ABA",
			balance: "120.00",
		});
	});

	test("duplicate name returns 409 CONFLICT, not 500", async () => {
		await post({ name: "ABA", type: "bank", currency: "USD" });

		const res = await post({ name: "ABA", type: "bank", currency: "USD" });

		expect(res.status).toBe(409);
		expect((await res.json()).error.code).toBe("CONFLICT");
	});
});
