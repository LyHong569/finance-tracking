import { describe, expect, test } from "bun:test";
import {
	budgetRangeError,
	createBudgetSchema,
	updateBudgetSchema,
} from "../budgets.schema";

const base = {
	name: "Food",
	amount: 300,
	period: "monthly",
	startDate: "2026-01-01",
};

describe("createBudgetSchema", () => {
	test("accepts an open-ended recurring budget", () => {
		expect(createBudgetSchema.safeParse(base).success).toBe(true);
	});

	test("rejects a blank name", () => {
		expect(createBudgetSchema.safeParse({ ...base, name: "  " }).success).toBe(
			false,
		);
	});

	test("rejects endDate before startDate, on the endDate field", () => {
		const result = createBudgetSchema.safeParse({
			...base,
			endDate: "2025-12-31",
		});
		expect(result.error?.issues[0]?.path).toEqual(["endDate"]);
	});
});

describe("budgetRangeError", () => {
	test("custom period needs an endDate", () => {
		expect(
			budgetRangeError({ period: "custom", startDate: "2026-01-01" }),
		).toBeString();
		expect(
			budgetRangeError({
				period: "custom",
				startDate: "2026-01-01",
				endDate: "2026-01-31",
			}),
		).toBeUndefined();
	});

	test("same-day range is allowed", () => {
		expect(
			budgetRangeError({
				period: "weekly",
				startDate: "2026-01-01",
				endDate: "2026-01-01",
			}),
		).toBeUndefined();
	});
});

test("update rejects an empty body", () => {
	expect(updateBudgetSchema.safeParse({}).success).toBe(false);
	expect(updateBudgetSchema.safeParse({ name: "Rent" }).success).toBe(true);
});
