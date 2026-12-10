import { todayIn } from "@/core/date";
import { db } from "@/db";
import { exchangeRates } from "@/db/schemas";
import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createCategory, createWallet } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
let categoryId: string;
let khrWalletId: string;

beforeEach(async () => {
	user = await signIn();
	categoryId = (await createCategory(user.userId)).id;
	khrWalletId = (await createWallet(user.userId, { currency: "KHR" })).id;
});

const post = (body: object) =>
	user.request("/api/transactions", {
		method: "POST",
		body: { type: "expense", categoryId, walletId: khrWalletId, ...body },
	});

describe("POST /api/transactions without exchangeRate", () => {
	test("base currency uses a rate of 1", async () => {
		const res = await post({ amount: 10, currency: "USD" });

		expect((await res.json()).data).toMatchObject({
			exchangeRate: "1.00000000",
			baseAmount: "10.0000",
		});
	});

	test("other currencies use the stored rate, inverted when needed", async () => {
		await db.insert(exchangeRates).values({
			userId: user.userId,
			baseCode: "USD",
			quoteCode: "KHR",
			rate: "4100",
			effectiveDate: todayIn("UTC"),
		});

		const res = await post({ amount: 24000, currency: "KHR" });

		expect((await res.json()).data).toMatchObject({
			exchangeRate: "0.00024390",
			baseAmount: "5.8536",
		});
	});

	test("missing rate returns 400 EXCHANGE_RATE_REQUIRED", async () => {
		const res = await post({ amount: 24000, currency: "KHR" });

		expect(res.status).toBe(400);
		expect((await res.json()).error).toMatchObject({
			code: "EXCHANGE_RATE_REQUIRED",
			details: { from: "KHR", to: "USD" },
		});
	});

	test("an explicit exchangeRate still wins", async () => {
		const res = await post({
			amount: 24000,
			currency: "KHR",
			exchangeRate: 0.00025,
		});

		expect((await res.json()).data.exchangeRate).toBe("0.00025000");
	});
});
