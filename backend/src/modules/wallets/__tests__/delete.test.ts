import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createWallet } from "@/test/factories";

import { expect, test } from "bun:test";

useTestDb();

test("DELETE /api/wallets/:id soft-deletes, then the wallet is gone", async () => {
	const user = await signIn();
	const wallet = await createWallet(user.userId);
	const remove = () =>
		user.request(`/api/wallets/${wallet.id}`, { method: "DELETE" });

	expect((await remove()).status).toBe(204);
	expect((await user.request(`/api/wallets/${wallet.id}`)).status).toBe(404);
	expect((await remove()).status).toBe(404);
});
