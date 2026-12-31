import { db } from "@/db";
import { budgets, categories, transactions, wallets } from "@/db/schemas";

type NewWallet = Partial<typeof wallets.$inferInsert>;
type NewCategory = Partial<typeof categories.$inferInsert>;
type NewTransaction = Partial<typeof transactions.$inferInsert>;
type NewBudget = Partial<typeof budgets.$inferInsert>;

let seq = 0;
const unique = (prefix: string) => `${prefix} ${++seq}`;
const first = <T>(rows: T[]): T => {
	const row = rows[0];
	if (!row) throw new Error("Expected inserted row");
	return row;
};

export const createWallet = (userId: string, overrides: NewWallet = {}) =>
	db
		.insert(wallets)
		.values({
			userId,
			name: unique("Wallet"),
			type: "cash",
			currency: "USD",
			...overrides,
		})
		.returning()
		.then(first);

export const createCategory = (userId: string, overrides: NewCategory = {}) =>
	db
		.insert(categories)
		.values({ userId, name: unique("Category"), type: "expense", ...overrides })
		.returning()
		.then(first);

export const createTransaction = (
	userId: string,
	walletId: string,
	categoryId: string | null,
	overrides: NewTransaction = {},
) =>
	db
		.insert(transactions)
		.values({
			userId,
			walletId,
			categoryId,
			no: unique("TRX").replace(" ", "-"),
			type: "expense",
			amount: "10",
			currency: "USD",
			exchangeRate: "1",
			baseAmount: "10",
			...overrides,
		})
		.returning()
		.then(first);

export const createBudget = (userId: string, overrides: NewBudget = {}) =>
	db
		.insert(budgets)
		.values({
			userId,
			name: unique("Budget"),
			amount: "500",
			period: "monthly",
			startDate: "2026-01-01",
			...overrides,
		})
		.returning()
		.then(first);
