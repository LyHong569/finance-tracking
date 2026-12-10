import { expect, test } from "bun:test";
import {
	createExchangeRateSchema,
	resolveExchangeRateQuerySchema,
	updateExchangeRateSchema,
} from "../exchange-rates.schema";

test("a rate needs two different currencies", () => {
	const rate = { rate: 4100, effectiveDate: "2026-12-01" };

	expect(
		createExchangeRateSchema.safeParse({
			...rate,
			baseCode: "USD",
			quoteCode: "KHR",
		}).success,
	).toBe(true);
	expect(
		createExchangeRateSchema.safeParse({
			...rate,
			baseCode: "USD",
			quoteCode: "USD",
		}).success,
	).toBe(false);
	expect(
		resolveExchangeRateQuerySchema.safeParse({ from: "KHR", to: "KHR" })
			.success,
	).toBe(false);
});

test("the currency pair can't be edited", () => {
	expect(updateExchangeRateSchema.safeParse({ baseCode: "KHR" }).success).toBe(
		false,
	);
});
