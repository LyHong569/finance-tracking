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

const remove = (id: string) =>
	user.request(`/api/transactions/${id}`, { method: "DELETE" });

describe("DELETE /api/transactions/:id", () => {
	test("soft-deletes, then the transaction is gone", async () => {
		const wallet = await createWallet(user.userId);
		const category = await createCategory(user.userId);
		const trx = await createTransaction(user.userId, wallet.id, category.id);

		expect((await remove(trx.id)).status).toBe(204);
		expect((await user.request(`/api/transactions/${trx.id}`)).status).toBe(
			404,
		);
		expect((await remove(trx.id)).status).toBe(404);
	});

	test("returns 400 for a malformed id", async () => {
		expect((await remove("not-a-uuid")).status).toBe(400);
	});
});
