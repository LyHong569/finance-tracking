export const GENDERS = ["male", "female"] as const;

export const TRANSACTION_TYPES = ["income", "expense", "transfer"] as const;

export const WALLET_TYPES = ["bank", "cash", "ewallet", "card"] as const;

export const CURRENCY_CODES = ["USD", "KHR"] as const;

export const BUDGET_PERIODS = [
	"custom",
	"weekly",
	"monthly",
	"yearly",
] as const;

export const CATEGORY_TYPES = ["income", "expense"] as const;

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
