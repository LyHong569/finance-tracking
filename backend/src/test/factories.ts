import { db } from "@/db";
import { categories, transactions, wallets } from "@/db/schemas";

type NewWallet = Partial<typeof wallets.$inferInsert>;
type NewCategory = Partial<typeof categories.$inferInsert>;
type NewTransaction = Partial<typeof transactions.$inferInsert>;

let seq = 0;
const unique = (prefix: string) => `${prefix} ${++seq}`;

export const createWallet = (userId: string, overrides: NewWallet = {}) =>
	db
		.insert(wallets)
		.values({ userId, name: unique("Wallet"), type: "cash", currency: "USD", ...overrides })
		.returning()
		.then((r) => r[0]!);

export const createCategory = (userId: string, overrides: NewCategory = {}) =>
	db
		.insert(categories)
		.values({ userId, name: unique("Category"), type: "expense", ...overrides })
		.returning()
		.then((r) => r[0]!);

// inserts directly, skipping the service, for tests that only need existing rows
export const createTransaction = (
	userId: string,
	walletId: string,
	categoryId: string,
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
		.then((r) => r[0]!);
