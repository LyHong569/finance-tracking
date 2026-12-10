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

const list = async (query = "") => {
	const res = await user.request(`/api/wallets${query}`);
	expect(res.status).toBe(200);
	return (await res.json()).data as { name: string; balance: string }[];
};

describe("GET /api/wallets", () => {
	test("balance = opening + income - expense - transfers out + transfers in", async () => {
		const bank = await createWallet(user.userId, {
			name: "Bank",
			openingBalance: "100",
		});
		const cash = await createWallet(user.userId, {
			name: "KHR",
			currency: "KHR",
		});
		const income = await createCategory(user.userId, { type: "income" });
		const expense = await createCategory(user.userId, { type: "expense" });

		await createTransaction(user.userId, bank.id, income.id, {
			type: "income",
			amount: "50",
		});
		await createTransaction(user.userId, bank.id, expense.id, { amount: "30" });
		await createTransaction(user.userId, bank.id, expense.id, {
			amount: "999",
			deletedAt: new Date(),
		});
		await createTransaction(user.userId, bank.id, null, {
			type: "transfer",
			destinationWalletId: cash.id,
			amount: "20",
			destinationAmount: "82000",
		});

		const wallets = Object.fromEntries(
			(await list()).map((w) => [w.name, w.balance]),
		);

		expect(wallets).toMatchObject({
			Bank: "100.00",
			KHR: "82000.00",
			Cash: "0.00",
		});
	});

	test("hides archived wallets unless asked", async () => {
		await createWallet(user.userId, { name: "Old", isArchived: true });

		expect((await list()).map((w) => w.name)).toEqual(["Cash"]);
		expect((await list("?includeArchived=true")).map((w) => w.name)).toEqual([
			"Cash",
			"Old",
		]);
	});
});
