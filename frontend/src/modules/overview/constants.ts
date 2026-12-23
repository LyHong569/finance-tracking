import {
	IconBuildingBank,
	IconCoffee,
	IconPigMoney,
	IconShoppingCart,
	IconTrendingDown,
	IconTrendingUp,
	IconWallet,
} from "@tabler/icons-react";

import type { StatCardProps } from "@/components/molecules/stat-card";

import type {
	BudgetAtRisk,
	CashflowRange,
	CashflowTrendPoint,
	ExpenseBreakdownItem,
	OverviewWallet,
	RecentTransaction,
} from "./interface";

export const OVERVIEW_STATS: StatCardProps[] = [
	{
		label: "Net Worth",
		value: "$24,000.00",
		description: "+2.4% vs Nov",
		icon: IconBuildingBank,
		isUpTrending: true,
	},
	{
		label: "Monthly Income",
		value: "$4,820.50",
		description: "+$300.00 vs Nov",
		icon: IconTrendingUp,
		isUpTrending: true,
	},
	{
		label: "Monthly Expense",
		value: "$2,140.25",
		description: "-3.1% vs Nov",
		icon: IconTrendingDown,
		isUpTrending: false,
	},
	{
		label: "Monthly Net Saving",
		value: "$2,680.25",
		description: "+45.4% vs Nov",
		icon: IconPigMoney,
		isUpTrending: true,
	},
];

export const OVERVIEW_WALLETS: OverviewWallet[] = [
	{
		id: "aba-usd",
		label: "ABA Bank USD",
		amount: "$12,500.00",
		currencyCode: "USD",
	},
	{
		id: "acleda-khr",
		label: "ACLEDA Bank KHR",
		amount: "៛18,400,000",
		currencyCode: "KHR",
		exchangeAmount: "$4,543.21",
	},
	{
		id: "cash-usd",
		label: "Cash USD",
		amount: "$1,450.00",
		currencyCode: "USD",
	},
];

export const BUDGETS_AT_RISK: BudgetAtRisk[] = [
	{
		id: "dining-coffee",
		category: "Dining & Coffee",
		spent: 380,
		limit: 350,
		status: "over",
	},
	{
		id: "groceries-markets",
		category: "Groceries & Markets",
		spent: 425,
		limit: 500,
		status: "near",
	},
];

export const RECENT_TRANSACTIONS: RecentTransaction[] = [
	{
		id: "tx-1",
		title: "Groceries & Markets · Lucky Supermarket",
		subtitle: "ACLEDA KHR · Dec 21, 2026",
		amount: "-៛185,000",
		exchangeAmount: "-$45.68",
		type: "expense",
		icon: IconShoppingCart,
	},
	{
		id: "tx-2",
		title: "Dining & Coffee · Brown Coffee",
		subtitle: "ABA Bank USD · Dec 20, 2026",
		amount: "-$8.50",
		type: "expense",
		icon: IconCoffee,
	},
	{
		id: "tx-3",
		title: "Salary · Monthly Payroll",
		subtitle: "ABA Bank USD · Dec 18, 2026",
		amount: "+$3,200.00",
		type: "income",
		icon: IconWallet,
	},
];

export const CASHFLOW_TREND_BY_RANGE: Record<
	CashflowRange,
	CashflowTrendPoint[]
> = {
	"4w": [
		{ label: "W1", income: 1180, expense: 640 },
		{ label: "W2", income: 1250, expense: 720 },
		{ label: "W3", income: 1120, expense: 690 },
		{ label: "W4", income: 1370, expense: 730, isCurrent: true },
	],
	"6m": [
		{ label: "Jul", income: 4350, expense: 2680 },
		{ label: "Aug", income: 4580, expense: 2890 },
		{ label: "Sep", income: 4210, expense: 3080 },
		{ label: "Oct", income: 4860, expense: 2740 },
		{ label: "Nov", income: 4590, expense: 2690 },
		{ label: "Dec", income: 4920, expense: 2780, isCurrent: true },
	],
	"1y": [
		{ label: "Jan", income: 3950, expense: 2510 },
		{ label: "Feb", income: 4100, expense: 2420 },
		{ label: "Mar", income: 4280, expense: 2630 },
		{ label: "Apr", income: 4150, expense: 2580 },
		{ label: "May", income: 4420, expense: 2710 },
		{ label: "Jun", income: 4510, expense: 2840 },
		{ label: "Jul", income: 4350, expense: 2680 },
		{ label: "Aug", income: 4580, expense: 2890 },
		{ label: "Sep", income: 4210, expense: 3080 },
		{ label: "Oct", income: 4860, expense: 2740 },
		{ label: "Nov", income: 4590, expense: 2690 },
		{ label: "Dec", income: 4920, expense: 2780, isCurrent: true },
	],
};

export const EXPENSE_BREAKDOWN_DATA: ExpenseBreakdownItem[] = [
	{ key: "housing", category: "Housing & Utilities", amount: 1003 },
	{ key: "groceries", category: "Groceries & Markets", amount: 581 },
	{ key: "dining", category: "Dining & Coffee", amount: 422 },
	{ key: "transport", category: "Transport & Fuel", amount: 370 },
	{ key: "subscriptions", category: "Subscriptions", amount: 124 },
	{ key: "healthcare", category: "Healthcare", amount: 85 },
	{ key: "entertainment", category: "Entertainment", amount: 55.5 },
];
