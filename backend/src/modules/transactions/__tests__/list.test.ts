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

const list = async (query = "") => {
	const res = await user.request(`/api/transactions${query}`);
	expect(res.status).toBe(200);
	return res.json();
};

describe("GET /api/transactions", () => {
	test("paginates and reports totals", async () => {
		for (let i = 0; i < 3; i++)
			await createTransaction(user.userId, walletId, categoryId);

		const { data, meta } = await list("?limit=2&page=2");

		expect(data).toHaveLength(1);
		expect(meta).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
	});

	test("only returns the user's own, non-deleted transactions", async () => {
		const other = await signIn();
		const otherWallet = await createWallet(other.userId);
		const otherCategory = await createCategory(other.userId);
		await createTransaction(other.userId, otherWallet.id, otherCategory.id);
		await createTransaction(user.userId, walletId, categoryId, {
			deletedAt: new Date(),
		});
		const mine = await createTransaction(user.userId, walletId, categoryId);

		const { data } = await list();

		expect(data.map((t: { id: string }) => t.id)).toEqual([mine.id]);
	});

	test("searches note and sorts by amount", async () => {
		await createTransaction(user.userId, walletId, categoryId, {
			note: "coffee",
			baseAmount: "3",
		});
		await createTransaction(user.userId, walletId, categoryId, {
			note: "coffee beans",
			baseAmount: "20",
		});
		await createTransaction(user.userId, walletId, categoryId, {
			note: "rent",
			baseAmount: "500",
		});

		const { data } = await list("?search=coffee&sortBy=amount&sortOrder=asc");

		expect(data.map((t: { note: string }) => t.note)).toEqual([
			"coffee",
			"coffee beans",
		]);
	});
});
