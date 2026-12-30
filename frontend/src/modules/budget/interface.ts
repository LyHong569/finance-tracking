import type { TBudgetPeriod } from "@/types/interface";

export type TBudgetPeriodFilter = "all" | TBudgetPeriod;
export type TBudgetLifecycle = "active" | "expired";
export type TBudgetHealth = "on_track" | "near" | "over";

export interface IBudgetPeriodWindow {
	startDate: string;
	endDate: string;
	label: string;
	isCurrent: boolean;
}

export interface IBudgetPeriodHistoryItem extends IBudgetPeriodWindow {
	amount: number;
	spent: number;
}

export interface IBudgetItem {
	id: string;
	name: string;
	categoryId: string | null;
	categoryName: string | null;
	amount: number;
	spent: number;
	period: TBudgetPeriod;
	startDate: string;
	endDate: string | null;
	history?: IBudgetPeriodHistoryItem[];
}

export interface IBudgetStats {
	totalBudgeted: number;
	totalSpent: number;
	remaining: number;
	utilizationPercent: number;
	activeCount: number;
	onTrackCount: number;
	nearLimitCount: number;
	overLimitCount: number;
	daysLeftInMonth: number;
	currentMonthLabel: string;
}

export interface IApiBudget {
	id: string;
	userId: string;
	categoryId: string | null;
	name: string;
	amount: string;
	period: TBudgetPeriod;
	startDate: string;
	endDate: string | null;
	createdAt: string;
	updatedAt: string;
	deletedAt: string | null;
}
