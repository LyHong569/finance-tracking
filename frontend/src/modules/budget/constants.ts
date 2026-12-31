import dayjs from "dayjs";

import { BUDGET_PERIODS } from "@/configs/data";
import { formatDateRangeLabel } from "@/lib/dayjs";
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
