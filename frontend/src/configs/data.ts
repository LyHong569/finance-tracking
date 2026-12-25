import type { TCategoryType, TRecordStatus } from "@/types/interface";

export const TRANSACTION_TYPES = ["expense", "income", "transfer"] as const;

export const WALLET_TYPES = ["bank", "cash", "ewallet", "card"] as const;

export const RECORD_STATUSES = ["active", "archived"] as const;

export const RECORD_STATUS_FILTERS: {
	value: TRecordStatus;
	label: string;
}[] = [
	{ value: "active", label: "Active" },
	{ value: "archived", label: "Archived" },
];

export const CURRENCY_CODES = ["USD", "KHR"] as const;

export const CATEGORY_TYPES = ["expense", "income"] as const;

export const CATEGORY_TYPE_FILTERS: {
	value: TCategoryType;
	label: string;
}[] = [
	{ value: "expense", label: "Expense" },
	{ value: "income", label: "Income" },
];

export const BUDGET_PERIODS = [
	"weekly",
	"monthly",
	"yearly",
	"custom",
] as const;
