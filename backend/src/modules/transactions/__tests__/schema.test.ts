import { describe, expect, test } from "bun:test";
import { createTransactionSchema } from "../transactions.schema";

const walletId = "6f1c1b7e-7c1a-4e5b-9a3d-1b2c3d4e5f60";
const otherId = "6f1c1b7e-7c1a-4e5b-9a3d-1b2c3d4e5f61";
const base = { walletId, amount: 10, currency: "USD", exchangeRate: 1 };

const parse = (input: object) =>
	createTransactionSchema.safeParse({ ...base, ...input });

describe("createTransactionSchema", () => {
	test("income/expense require a category", () => {
		expect(parse({ type: "expense" }).success).toBe(false);
	});

	test("amounts are coerced to decimal strings for numeric columns", () => {
		expect(parse({ type: "expense", categoryId: otherId }).data?.amount).toBe(
			"10",
		);
	});

	test("transfer needs a different destination wallet and amount", () => {
		const transfer = { type: "transfer", destinationAmount: 41000 };

		expect(parse({ ...transfer, destinationWalletId: otherId }).success).toBe(
			true,
		);
		expect(parse({ ...transfer, destinationWalletId: walletId }).success).toBe(
			false,
		);
	});

	test("transfer forbids a category", () => {
		expect(
			parse({
				type: "transfer",
				destinationWalletId: otherId,
				destinationAmount: 10,
				categoryId: otherId,
			}).success,
		).toBe(false);
	});

	test("coerces ISO date strings into Date objects", () => {
		const res = parse({
			type: "expense",
			categoryId: otherId,
			date: "2026-03-15T12:00:00.000Z",
		});

		expect(res.success).toBe(true);
		expect(res.data?.date).toBeInstanceOf(Date);
		expect(res.data?.date?.toISOString()).toBe("2026-03-15T12:00:00.000Z");
	});
});
