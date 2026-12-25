import type { BUDGET_PERIODS } from "@/config/constants";

export type BudgetPeriod = (typeof BUDGET_PERIODS)[number];
export type RecurringBudgetPeriod = Exclude<BudgetPeriod, "custom">;

export interface BudgetWindowInput {
	period: BudgetPeriod;
	startDate: string;
	endDate: string | null;
}

export interface BudgetWindow {
	/** Unclamped period start (matches Postgres `date_trunc`), e.g. `2026-10-01` */
	bucketStart: string;
	start: string;
	end: string;
	label: string;
	isCurrent: boolean;
}

const MONTH_SHORT = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
] as const;

const parseUtc = (iso: string): Date => {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(Date.UTC(y, m - 1, d));
};

export const formatIsoDate = (date: Date): string =>
	date.toISOString().slice(0, 10);

export const addDaysIso = (iso: string, days: number): string => {
	const date = parseUtc(iso);
	date.setUTCDate(date.getUTCDate() + days);
	return formatIsoDate(date);
};

const formatRangeLabel = (start: string, end: string): string => {
	const s = parseUtc(start);
	const e = parseUtc(end);
	const sLabel = `${MONTH_SHORT[s.getUTCMonth()]} ${s.getUTCDate()}`;
	const eLabel = `${MONTH_SHORT[e.getUTCMonth()]} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
	return s.getUTCFullYear() === e.getUTCFullYear()
		? `${sLabel} – ${eLabel}`
		: `${sLabel}, ${s.getUTCFullYear()} – ${eLabel}`;
};

const periodBounds = (period: RecurringBudgetPeriod, refIso: string) => {
	const d = parseUtc(refIso);
	const y = d.getUTCFullYear();
	const m = d.getUTCMonth();

	if (period === "weekly") {
		const mondayOffset = (d.getUTCDay() + 6) % 7;
		const start = formatIsoDate(
			new Date(Date.UTC(y, m, d.getUTCDate() - mondayOffset)),
		);
		const end = addDaysIso(start, 6);
		return { start, end, label: formatRangeLabel(start, end) };
	}

	if (period === "monthly") {
		const start = formatIsoDate(new Date(Date.UTC(y, m, 1)));
		const end = formatIsoDate(new Date(Date.UTC(y, m + 1, 0)));
		return { start, end, label: `${MONTH_SHORT[m]} ${y}` };
	}

	return { start: `${y}-01-01`, end: `${y}-12-31`, label: String(y) };
};

const toWindow = (
	raw: { start: string; end: string; label: string },
	budget: BudgetWindowInput,
	today: string,
): BudgetWindow => {
	const start = raw.start < budget.startDate ? budget.startDate : raw.start;
	const end =
		budget.endDate && raw.end > budget.endDate ? budget.endDate : raw.end;
	return {
		bucketStart: raw.start,
		start,
		end,
		label: raw.label,
		isCurrent: today >= start && today <= end,
	};
};

export const getCurrentBudgetWindow = (
	budget: BudgetWindowInput,
	today: string = formatIsoDate(new Date()),
): BudgetWindow => {
	if (budget.period === "custom") {
		const end = budget.endDate ?? budget.startDate;
		return {
			bucketStart: budget.startDate,
			start: budget.startDate,
			end,
			label: formatRangeLabel(budget.startDate, end),
			isCurrent: today >= budget.startDate && today <= end,
		};
	}

	const clampedRef =
		budget.endDate && today > budget.endDate
			? budget.endDate
			: today < budget.startDate
				? budget.startDate
				: today;

	return toWindow(periodBounds(budget.period, clampedRef), budget, today);
};

export const getBudgetHistoryWindows = (
	budget: BudgetWindowInput,
	today: string = formatIsoDate(new Date()),
	limit = 12,
): BudgetWindow[] => {
	if (budget.period === "custom") {
		return [getCurrentBudgetWindow(budget, today)];
	}
	if (today < budget.startDate) {
		return [];
	}

	const anchor =
		budget.endDate && today > budget.endDate ? budget.endDate : today;
	const windows: BudgetWindow[] = [];

	for (
		let ref = anchor;
		windows.length < limit;
		ref = addDaysIso(windows[windows.length - 1].bucketStart, -1)
	) {
		const raw = periodBounds(budget.period, ref);
		if (raw.end < budget.startDate) break;
		windows.push(toWindow(raw, budget, today));
		if (raw.start <= budget.startDate) break;
	}

	return windows;
};
