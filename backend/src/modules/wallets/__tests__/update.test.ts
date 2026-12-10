import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";
import { createWallet } from "@/test/factories";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const patch = (id: string, body: unknown) =>
	user.request(`/api/wallets/${id}`, { method: "PATCH", body });

describe("PATCH /api/wallets/:id", () => {
	test("renames and archives", async () => {
		const wallet = await createWallet(user.userId);

		const res = await patch(wallet.id, { name: "Savings", isArchived: true });

		expect((await res.json()).data).toMatchObject({
			name: "Savings",
			isArchived: true,
		});
	});

	test("returns 404 for another user's wallet", async () => {
		const other = await signIn();
		const theirs = await createWallet(other.userId);

		expect((await patch(theirs.id, { name: "mine" })).status).toBe(404);
	});
});
