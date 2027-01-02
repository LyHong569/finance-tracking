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
let walletId: string;
let categoryId: string;

beforeEach(async () => {
	user = await signIn();
	walletId = (await createWallet(user.userId)).id;
	categoryId = (await createCategory(user.userId)).id;
});

const patch = (id: string, body: unknown) =>
	user.request(`/api/transactions/${id}`, { method: "PATCH", body });

describe("PATCH /api/transactions/:id", () => {
	test("recomputes baseAmount from the stored value of the field not sent", async () => {
		const trx = await createTransaction(user.userId, walletId, categoryId, {
			amount: "10",
			exchangeRate: "1",
		});

		const res = await patch(trx.id, { exchangeRate: 4000 });

		expect(res.status).toBe(200);
		expect((await res.json()).data).toMatchObject({
			amount: "10.00",
			baseAmount: "40000.0000",
		});
	});

	test("concurrent PATCHes of amount and rate keep baseAmount consistent", async () => {
		const trx = await createTransaction(user.userId, walletId, categoryId, {
			amount: "10",
			exchangeRate: "1",
		});

		await Promise.all([
			patch(trx.id, { amount: 20 }),
			patch(trx.id, { exchangeRate: 2 }),
		]);

		const { data: final } = await (
			await user.request(`/api/transactions/${trx.id}`)
		).json();
		expect(final).toMatchObject({
			amount: "20.00",
			exchangeRate: "2.00000000",
			baseAmount: "40.0000",
		});
	});

	test("updates the transaction date", async () => {
		const trx = await createTransaction(user.userId, walletId, categoryId);
		const pastDate = "2025-10-05T12:00:00.000Z";

		const res = await patch(trx.id, { date: pastDate });

		expect(res.status).toBe(200);
		expect((await res.json()).data.date).toBe(pastDate);
	});

	test("rejects destinationAmount on a non-transfer", async () => {
		const trx = await createTransaction(user.userId, walletId, categoryId);

		const res = await patch(trx.id, { destinationAmount: 5 });

		expect((await res.json()).error.code).toBe("TRANSACTION_FIELD_NOT_ALLOWED");
	});

	test("returns 404 for another user's transaction", async () => {
		const other = await signIn();
		const otherWallet = await createWallet(other.userId);
		const otherCategory = await createCategory(other.userId);
		const theirs = await createTransaction(
			other.userId,
			otherWallet.id,
			otherCategory.id,
		);

		const res = await patch(theirs.id, { note: "mine now" });

		expect(res.status).toBe(404);
	});
});
