import type { Icon as TablerIcon } from "@tabler/icons-react";

export interface OverviewWallet {
	id: string;
	label: string;
	amount: string;
	currencyCode: "USD" | "KHR";
	exchangeAmount?: string;
}

export interface BudgetAtRisk {
	id: string;
	category: string;
	spent: number;
	limit: number;
	status: "over" | "near";
}

export interface RecentTransaction {
	id: string;
	title: string;
	subtitle: string;
	amount: string;
	exchangeAmount?: string;
	type: "income" | "expense";
	icon: TablerIcon;
}

export type CashflowRange = "4w" | "6m" | "1y";

export interface CashflowTrendPoint {
	label: string;
	income: number;
	expense: number;
	isCurrent?: boolean;
}

export interface ExpenseBreakdownItem {
	key: string;
	category: string;
	amount: number;
}
