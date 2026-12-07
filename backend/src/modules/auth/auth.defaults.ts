import { CURRENCY_CODES } from "@/config/constants";
import { db } from "@/db";
import { categories, userSettings, wallets } from "@/db/schemas";

// names match the frontend's CATEGORY_OPTIONS; icon keys map to Tabler icons there
export const DEFAULT_CATEGORIES = [
	{ name: "Salary", type: "income", icon: "briefcase" },
	{ name: "Freelance", type: "income", icon: "trending-up" },
	{ name: "Investment", type: "income", icon: "trending-up" },
	{ name: "Food & Dining", type: "expense", icon: "tools-kitchen" },
	{ name: "Utilities", type: "expense", icon: "bolt" },
	{ name: "Shopping", type: "expense", icon: "shopping-cart" },
	{ name: "Entertainment", type: "expense", icon: "device-tv" },
	{ name: "Health", type: "expense", icon: "heart-handshake" },
] as const;

// runs after sign-up; one transaction so a user never ends up with half their defaults
export const createUserDefaults = (userId: string) =>
	db.transaction(async (tx) => {
		await tx.insert(userSettings).values({ userId });
		await tx
			.insert(categories)
			.values(DEFAULT_CATEGORIES.map((category) => ({ ...category, userId })));
		await tx.insert(wallets).values({
			userId,
			name: "Cash",
			type: "cash",
			// same default as user_settings.base_currency
			currency: CURRENCY_CODES[0],
		});
	});
