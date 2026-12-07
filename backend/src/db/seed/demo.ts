import { eq } from "drizzle-orm";

import { db } from "@/db";
import { todayIn } from "@/core/date";
import { categories, exchangeRates, user, wallets } from "@/db/schemas";
import { auth } from "@/lib/auth";
import { transactionService } from "@/modules/transactions/transactions.service";

export const DEMO_USER = {
	name: "Demo User",
	email: "demo@finance.local",
	password: "password1234",
};

export const seedDemo = async () => {
	await db.delete(user).where(eq(user.email, DEMO_USER.email));

	const { user: demo } = await auth.api.signUpEmail({ body: DEMO_USER });

	const [bank, khrCash] = (await db
		.insert(wallets)
		.values([
			{ userId: demo.id, name: "ABA Bank", type: "bank", currency: "USD" },
			{ userId: demo.id, name: "Cash KHR", type: "cash", currency: "KHR" },
		])
		.returning()) as [typeof wallets.$inferSelect, typeof wallets.$inferSelect];

	await db.insert(exchangeRates).values({
		userId: demo.id,
		baseCode: "USD",
		quoteCode: "KHR",
		rate: "4100",
		effectiveDate: todayIn("UTC"),
	});

	const categoryRows = await db
		.select({ id: categories.id, name: categories.name })
		.from(categories)
		.where(eq(categories.userId, demo.id));
	const category = Object.fromEntries(categoryRows.map((c) => [c.name, c.id]));

	const usd = { currency: "USD" } as const;
	const samples: Parameters<typeof transactionService.create>[1][] = [
		{
			...usd,
			type: "income",
			walletId: bank.id,
			categoryId: category.Salary,
			amount: "1500",
			note: "Monthly salary",
		},
		{
			...usd,
			type: "expense",
			walletId: bank.id,
			categoryId: category.Utilities,
			amount: "45.30",
			note: "Electricity",
		},
		{
			...usd,
			type: "expense",
			walletId: bank.id,
			categoryId: category.Shopping,
			amount: "89.99",
		},
		{
			...usd,
			type: "transfer",
			walletId: bank.id,
			destinationWalletId: khrCash.id,
			amount: "100",
			destinationAmount: "410000",
			note: "ATM withdrawal",
		},
		{
			type: "expense",
			walletId: khrCash.id,
			categoryId: category["Food & Dining"],
			amount: "24000",
			currency: "KHR",
			note: "Lunch",
		},
	];
	for (const input of samples) {
		await transactionService.create(demo.id, input);
	}

	return demo;
};
