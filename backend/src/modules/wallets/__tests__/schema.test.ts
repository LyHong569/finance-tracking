import { expect, test } from "bun:test";
import { createWalletSchema, updateWalletSchema } from "../wallets.schema";

const base = { name: "Visa", type: "card", currency: "USD" };

test("opening balance may be negative", () => {
	expect(
		createWalletSchema.parse({ ...base, openingBalance: -250.5 })
			.openingBalance,
	).toBe("-250.5");
});

test("currency can't change after creation", () => {
	expect(updateWalletSchema.safeParse({ currency: "KHR" }).success).toBe(false);
});

test("update rejects an empty body", () => {
	expect(updateWalletSchema.safeParse({}).success).toBe(false);
});
