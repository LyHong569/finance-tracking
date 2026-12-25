import dayjs from "dayjs";

import { BUDGET_PERIODS } from "@/configs/data";
import type { TBudgetPeriod } from "@/types/interface";

import type {
	IBudgetItem,
	IBudgetPeriodHistoryItem,
	IBudgetPeriodWindow,
	TBudgetHealth,
	TBudgetLifecycle,
	TBudgetPeriodFilter,
} from "./interface";

export const BUDGET_PERIOD_LABELS: Record<TBudgetPeriod, string> = {
	weekly: "Weekly",
	monthly: "Monthly",
	yearly: "Yearly",
	custom: "Custom",
};

export const BUDGET_PERIOD_OPTIONS: {
	value: TBudgetPeriod;
	label: string;
}[] = BUDGET_PERIODS.map((period) => ({
	value: period,
	label: BUDGET_PERIOD_LABELS[period],
}));

export const BUDGET_PERIOD_FILTERS: {
	value: TBudgetPeriodFilter;
	label: string;
}[] = [{ value: "all", label: "All" }, ...BUDGET_PERIOD_OPTIONS];

export const BUDGET_LIFECYCLE_OPTIONS: {
	value: TBudgetLifecycle;
	label: string;
}[] = [
	{ value: "active", label: "Active" },
	{ value: "expired", label: "Expired" },
];

export const BUDGET_HEALTH_CONFIG: Record<
	TBudgetHealth,
	{ label: string; badgeClassName: string; barClassName: string }
> = {
	on_track: {
		label: "On Track",
		badgeClassName: "bg-primary text-primary-foreground",
		barClassName: "bg-primary",
	},
	near: {
		label: "Near Limit",
		badgeClassName: "bg-warning text-on-warning",
		barClassName: "bg-warning",
	},
	over: {
		label: "Over Limit",
		badgeClassName: "bg-error text-on-error",
		barClassName: "bg-error",
	},
};

export const getBudgetHealth = (
	spent: number,
	amount: number,
): TBudgetHealth => {
	if (amount <= 0) return "on_track";
	const ratio = spent / amount;
	if (ratio > 1) return "over";
	if (ratio >= 0.8) return "near";
	return "on_track";
};

export const isBudgetExpired = (budget: IBudgetItem): boolean => {
	if (!budget.endDate) return false;
	return dayjs(budget.endDate).isBefore(dayjs().startOf("day"));
};

const formatDateRangeLabel = (startDate: string, endDate: string): string => {
	const start = dayjs(startDate);
	const end = dayjs(endDate);
	if (start.year() === end.year()) {
		return `${start.format("MMM D")} – ${end.format("MMM D, YYYY")}`;
	}
	return `${start.format("MMM D, YYYY")} – ${end.format("MMM D, YYYY")}`;
};

const getRawRecurringWindow = (
	period: Exclude<TBudgetPeriod, "custom">,
	ref: dayjs.Dayjs,
): { startDate: string; endDate: string; label: string } => {
	if (period === "weekly") {
		const isoDayIndex = (ref.day() + 6) % 7; // Monday = 0 .. Sunday = 6
		const start = ref.subtract(isoDayIndex, "day");
		const end = start.add(6, "day");
		const startDate = start.format("YYYY-MM-DD");
		const endDate = end.format("YYYY-MM-DD");
		return {
			startDate,
			endDate,
			label: formatDateRangeLabel(startDate, endDate),
		};
	}

	if (period === "monthly") {
		const start = ref.startOf("month");
		const end = ref.endOf("month");
		return {
			startDate: start.format("YYYY-MM-DD"),
			endDate: end.format("YYYY-MM-DD"),
			label: start.format("MMM YYYY"),
		};
	}

	const start = ref.startOf("year");
	const end = ref.endOf("year");
	return {
		startDate: start.format("YYYY-MM-DD"),
		endDate: end.format("YYYY-MM-DD"),
		label: start.format("YYYY"),
	};
};

export const getCurrentPeriodWindow = (
	budget: Pick<IBudgetItem, "period" | "startDate" | "endDate">,
	today = dayjs().startOf("day"),
): IBudgetPeriodWindow => {
	const todayIso = today.format("YYYY-MM-DD");

	if (budget.period === "custom") {
		const endDate = budget.endDate ?? budget.startDate;
		return {
			startDate: budget.startDate,
			endDate,
			label: formatDateRangeLabel(budget.startDate, endDate),
			isCurrent: todayIso >= budget.startDate && todayIso <= endDate,
		};
	}

	let ref = today;
	if (budget.endDate && todayIso > budget.endDate) {
		ref = dayjs(budget.endDate);
	}
	if (ref.format("YYYY-MM-DD") < budget.startDate) {
		ref = dayjs(budget.startDate);
	}

	const raw = getRawRecurringWindow(budget.period, ref);
	const startDate =
		raw.startDate < budget.startDate ? budget.startDate : raw.startDate;
	const endDate =
		budget.endDate && raw.endDate > budget.endDate
			? budget.endDate
			: raw.endDate;

	return {
		startDate,
		endDate,
		label: raw.label,
		isCurrent: todayIso >= startDate && todayIso <= endDate,
	};
};

export const getBudgetHistory = (
	budget: IBudgetItem,
): IBudgetPeriodHistoryItem[] => {
	const current = getCurrentPeriodWindow(budget);
	const currentEntry: IBudgetPeriodHistoryItem = {
		...current,
		amount: budget.amount,
		spent: budget.spent,
	};

	if (budget.history && budget.history.length > 0) {
		const pastEntries = budget.history
			.filter(
				(entry) =>
					entry.startDate !== current.startDate ||
					entry.endDate !== current.endDate,
			)
			.map((entry) => ({
				...entry,
				amount: budget.amount,
				isCurrent: false,
			}));
		return [currentEntry, ...pastEntries];
	}

	return [currentEntry];
};

export const formatUsd = (amount: number) =>
	amount.toLocaleString("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});

export const BUDGETS: IBudgetItem[] = [
	{
		id: "budget-groceries",
		name: "Groceries & Markets",
		categoryId: "cat-groceries",
		categoryName: "Groceries & Markets",
		amount: 500,
		spent: 425,
		period: "monthly",
		startDate: "2026-09-01",
		endDate: null,
		history: [
			{
				startDate: "2026-11-01",
				endDate: "2026-11-30",
				label: "Nov 2026",
				isCurrent: false,
				amount: 500,
				spent: 468,
			},
			{
				startDate: "2026-10-01",
				endDate: "2026-10-31",
				label: "Oct 2026",
				isCurrent: false,
				amount: 500,
				spent: 534,
			},
			{
				startDate: "2026-09-01",
				endDate: "2026-09-30",
				label: "Sep 2026",
				isCurrent: false,
				amount: 500,
				spent: 382,
			},
		],
	},
	{
		id: "budget-dining",
		name: "Dining & Coffee",
		categoryId: "cat-coffee",
		categoryName: "Coffee & Drinks",
		amount: 350,
		spent: 380,
		period: "monthly",
		startDate: "2026-09-01",
		endDate: null,
		history: [
			{
				startDate: "2026-11-01",
				endDate: "2026-11-30",
				label: "Nov 2026",
				isCurrent: false,
				amount: 350,
				spent: 312,
			},
			{
				startDate: "2026-10-01",
				endDate: "2026-10-31",
				label: "Oct 2026",
				isCurrent: false,
				amount: 350,
				spent: 265,
			},
			{
				startDate: "2026-09-01",
				endDate: "2026-09-30",
				label: "Sep 2026",
				isCurrent: false,
				amount: 350,
				spent: 374,
			},
		],
	},
	{
		id: "budget-housing",
		name: "Housing & Utilities",
		categoryId: "cat-housing",
		categoryName: "Housing & Utilities",
		amount: 1100,
		spent: 820,
		period: "monthly",
		startDate: "2026-10-01",
		endDate: null,
		history: [
			{
				startDate: "2026-11-01",
				endDate: "2026-11-30",
				label: "Nov 2026",
				isCurrent: false,
				amount: 1100,
				spent: 1045,
			},
			{
				startDate: "2026-10-01",
				endDate: "2026-10-31",
				label: "Oct 2026",
				isCurrent: false,
				amount: 1100,
				spent: 990,
			},
		],
	},
	{
		id: "budget-transport",
		name: "Weekly Fuel & Commute",
		categoryId: "cat-transport",
		categoryName: "Transport & Fuel",
		amount: 120,
		spent: 72,
		period: "weekly",
		startDate: "2026-11-30",
		endDate: null,
		history: [
			{
				startDate: "2026-12-14",
				endDate: "2026-12-20",
				label: "Dec 14 – Dec 20, 2026",
				isCurrent: false,
				amount: 120,
				spent: 128,
			},
			{
				startDate: "2026-12-07",
				endDate: "2026-12-13",
				label: "Dec 7 – Dec 13, 2026",
				isCurrent: false,
				amount: 120,
				spent: 96,
			},
			{
				startDate: "2026-11-30",
				endDate: "2026-12-06",
				label: "Nov 30 – Dec 6, 2026",
				isCurrent: false,
				amount: 120,
				spent: 84,
			},
		],
	},
	{
		id: "budget-travel",
		name: "Year-End Holiday Trip",
		categoryId: null,
		categoryName: null,
		amount: 480,
		spent: 410,
		period: "custom",
		startDate: "2026-12-15",
		endDate: "2026-12-31",
	},
	{
		id: "budget-nov-conference",
		name: "November Conference Trip",
		categoryId: null,
		categoryName: null,
		amount: 450,
		spent: 432,
		period: "custom",
		startDate: "2026-11-10",
		endDate: "2026-11-15",
	},
];
