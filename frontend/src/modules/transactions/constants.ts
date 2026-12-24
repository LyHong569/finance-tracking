import {
	IconBolt,
	IconBriefcase,
	IconDeviceTv,
	IconHeartHandshake,
	IconShoppingCart,
	IconToolsKitchen2,
	IconTrendingUp,
} from "@tabler/icons-react";

import { TRANSACTION_TYPES } from "@/configs/data";
import type {
	CategoryOption,
	ITransactionType,
	ITransactionTypeFilter,
	Transaction,
	WalletOption,
} from "@/modules/transactions/interface";

export const TRANSACTION_TYPE_LABELS: Record<ITransactionType, string> = {
	expense: "Expense",
	income: "Income",
	transfer: "Transfer",
};

export const TRANSACTION_TYPE_OPTIONS = TRANSACTION_TYPES.map((type) => ({
	value: type,
	label: TRANSACTION_TYPE_LABELS[type],
}));

export const TRANSACTION_TYPE_FILTERS: {
	value: ITransactionTypeFilter;
	label: string;
}[] = [{ value: "all", label: "All Types" }, ...TRANSACTION_TYPE_OPTIONS];

export const CATEGORY_OPTIONS: CategoryOption[] = [
	{ id: 1, name: "Salary", icon: IconBriefcase, defaultType: "income" },
	{ id: 2, name: "Freelance", icon: IconTrendingUp, defaultType: "income" },
	{ id: 3, name: "Investment", icon: IconTrendingUp, defaultType: "income" },
	{
		id: 4,
		name: "Food & Dining",
		icon: IconToolsKitchen2,
		defaultType: "expense",
	},
	{ id: 5, name: "Utilities", icon: IconBolt, defaultType: "expense" },
	{ id: 6, name: "Shopping", icon: IconShoppingCart, defaultType: "expense" },
	{ id: 7, name: "Entertainment", icon: IconDeviceTv, defaultType: "expense" },
	{ id: 8, name: "Health", icon: IconHeartHandshake, defaultType: "expense" },
];

export const WALLET_OPTIONS: WalletOption[] = [
	{ id: 1, name: "BCA Primary", type: "Bank Account" },
	{ id: 2, name: "Mandiri Savings", type: "Bank Account" },
	{ id: 3, name: "Cash Wallet", type: "Cash" },
	{ id: 4, name: "Crypto Vault", type: "Cold Wallet" },
];

export const TRANSACTIONS_DATA: Transaction[] = [
	{
		id: "TX-9021",
		category: "Salary",
		icon: IconBriefcase,
		wallet: "BCA Primary",
		walletType: "Bank Account",
		date: "Nov 20, 2026",
		amount: 4500.0,
		type: "income",
		note: "November 2026 software engineering payroll",
	},
	{
		id: "TX-9020",
		category: "Food & Dining",
		icon: IconToolsKitchen2,
		wallet: "Cash Wallet",
		walletType: "Cash",
		date: "Nov 20, 2026",
		amount: 38.5,
		type: "expense",
		note: "Organic grocery run & fresh produce",
	},
	{
		id: "TX-9019",
		category: "Utilities",
		icon: IconBolt,
		wallet: "Mandiri Savings",
		walletType: "Bank Account",
		date: "Nov 19, 2026",
		amount: 95.0,
		type: "expense",
		note: "Monthly fiber internet & high-speed Wi-Fi",
	},
	{
		id: "TX-9018",
		category: "Freelance",
		icon: IconTrendingUp,
		wallet: "Mandiri Savings",
		walletType: "Bank Account",
		date: "Nov 19, 2026",
		amount: 850.0,
		type: "income",
		note: "Design system consultation milestone",
	},
	{
		id: "TX-9017",
		category: "Shopping",
		icon: IconShoppingCart,
		wallet: "BCA Primary",
		walletType: "Bank Account",
		date: "Nov 18, 2026",
		amount: 180.25,
		type: "expense",
		note: "Ergonomic keyboard and desk mat",
	},
	{
		id: "TX-9016",
		category: "Entertainment",
		icon: IconDeviceTv,
		wallet: "BCA Primary",
		walletType: "Bank Account",
		date: "Nov 17, 2026",
		amount: 24.99,
		type: "expense",
		note: "Family streaming service subscription",
	},
	{
		id: "TX-9015",
		category: "Investment",
		icon: IconTrendingUp,
		wallet: "Crypto Vault",
		walletType: "Cold Wallet",
		date: "Nov 16, 2026",
		amount: 320.0,
		type: "income",
		note: "Staking rewards & quarterly yield",
	},
	{
		id: "TX-9014",
		category: "Health",
		icon: IconHeartHandshake,
		wallet: "Cash Wallet",
		walletType: "Cash",
		date: "Nov 15, 2026",
		amount: 65.0,
		type: "expense",
		note: "Monthly gym and fitness membership",
	},
];
