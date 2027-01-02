import { app } from "@/app";
import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createCategory, createWallet } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const post = (body: unknown) =>
	user.request("/api/transactions", { method: "POST", body });

describe("POST /api/transactions", () => {
	test("creates an expense and computes baseAmount in Postgres", async () => {
		const wallet = await createWallet(user.userId);
		const category = await createCategory(user.userId);

		const res = await post({
			type: "expense",
			walletId: wallet.id,
			categoryId: category.id,
			amount: 12.5,
			currency: "USD",
			exchangeRate: 0.5,
		});

		expect(res.status).toBe(201);
		const { data } = await res.json();
		expect(data).toMatchObject({
			amount: "12.50",
			baseAmount: "6.2500",
			userId: user.userId,
		});
		expect(data.no).toStartWith("TRX-");
	});

	test("creates a transaction with a past date", async () => {
		const wallet = await createWallet(user.userId);
		const category = await createCategory(user.userId);
		const pastDate = "2025-11-10T12:00:00.000Z";

		const res = await post({
			type: "expense",
			walletId: wallet.id,
			categoryId: category.id,
			amount: 25,
			currency: "USD",
			exchangeRate: 1,
			date: pastDate,
		});

		expect(res.status).toBe(201);
		const { data } = await res.json();
		expect(data.date).toBe(pastDate);
	});

	test("creates a transfer between two owned wallets", async () => {
		const from = await createWallet(user.userId);
		const to = await createWallet(user.userId, { currency: "KHR" });

		const res = await post({
			type: "transfer",
			walletId: from.id,
			destinationWalletId: to.id,
			amount: 10,
			destinationAmount: 41000,
			currency: "USD",
			exchangeRate: 1,
		});

		expect(res.status).toBe(201);
	});

	test("rejects a wallet owned by another user", async () => {
		const other = await signIn();
		const theirWallet = await createWallet(other.userId);
		const category = await createCategory(user.userId);

		const res = await post({
			type: "expense",
			walletId: theirWallet.id,
			categoryId: category.id,
			amount: 10,
			currency: "USD",
			exchangeRate: 1,
		});

		expect(res.status).toBe(400);
		expect((await res.json()).error.code).toBe("INVALID_WALLET");
	});

	test("rejects a category whose type doesn't match", async () => {
		const wallet = await createWallet(user.userId);
		const income = await createCategory(user.userId, { type: "income" });

		const res = await post({
			type: "expense",
			walletId: wallet.id,
			categoryId: income.id,
			amount: 10,
			currency: "USD",
			exchangeRate: 1,
		});

		expect((await res.json()).error.code).toBe("INVALID_CATEGORY");
	});

	test("returns VALIDATION_FAILED for a bad body", async () => {
		const res = await post({ type: "expense" });

		expect(res.status).toBe(400);
		expect((await res.json()).error.code).toBe("VALIDATION_FAILED");
	});

	test("requires a session", async () => {
		const res = await app.request("/api/transactions", { method: "POST" });

		expect(res.status).toBe(401);
	});
});
