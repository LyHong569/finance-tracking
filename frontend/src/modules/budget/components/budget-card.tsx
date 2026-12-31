import { cn } from "cn";
import dayjs from "dayjs";
import type React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrencyAmount } from "@/utils/format-currency-amount";

import {
	BUDGET_HEALTH_CONFIG,
	BUDGET_PERIOD_LABELS,
	getBudgetHealth,
	getCurrentPeriodWindow,
	isBudgetExpired,
} from "../constants";
import type { IBudgetItem } from "../interface";

export interface IBudgetCardProps {
	budget: IBudgetItem;
	onViewLedger: () => void;
	onViewHistory?: () => void;
	onEdit: () => void;
	onDelete: () => void;
}

export const BudgetCard: React.FC<IBudgetCardProps> = ({
	budget,
	onViewLedger,
	onViewHistory,
	onEdit,
	onDelete,
}) => {
	const health = getBudgetHealth(budget.spent, budget.amount);
	const healthConfig = BUDGET_HEALTH_CONFIG[health];
	const expired = isBudgetExpired(budget);
	const currentWindow = getCurrentPeriodWindow(budget);
	const isRecurring = budget.period !== "custom";

	const usedPercent =
		budget.amount > 0 ? Math.round((budget.spent / budget.amount) * 100) : 0;
	const barWidth = Math.min(100, Math.max(0, usedPercent));
	const remaining = budget.amount - budget.spent;

	const periodLabel = BUDGET_PERIOD_LABELS[budget.period];
	const dateRange = `${dayjs(currentWindow.startDate).format("MMM D")} – ${dayjs(currentWindow.endDate).format("MMM D, YYYY")}`;
	const subtitle = budget.categoryName
		? `${budget.categoryName} · ${periodLabel} · ${dateRange}`
		: `${periodLabel} · ${dateRange}`;

	const daysRemaining = Math.max(
		1,
		dayjs(currentWindow.endDate).diff(dayjs().startOf("day"), "day") + 1,
	);
	const safeDailySpend =
		!expired && currentWindow.isCurrent && remaining > 0
			? remaining / daysRemaining
			: null;

	return (
		<div className="space-y-3 rounded-xl border border-border bg-card p-5">
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0 flex-1">
					<h4 className="truncate tracking-tight">{budget.name}</h4>
					<span className="block truncate font-light text-neutral text-xs">
						{subtitle}
					</span>
				</div>
				<Badge className={cn("shrink-0", healthConfig.badgeClassName)}>
					{healthConfig.label}
				</Badge>
			</div>

			<div className="space-y-2">
				<div className="flex items-end justify-between gap-2">
					<h3 className="tabular-nums">
						{formatCurrencyAmount(budget.spent)}{" "}
						<span className="font-normal text-neutral text-sm">
							/ {formatCurrencyAmount(budget.amount)}
						</span>
					</h3>
					{safeDailySpend !== null ? (
						<span className="shrink-0 font-light text-primary text-xs tabular-nums">
							{formatCurrencyAmount(safeDailySpend)} / day safe
						</span>
					) : remaining < 0 ? (
						<span className="shrink-0 font-light text-error text-xs tabular-nums">
							{formatCurrencyAmount(Math.abs(remaining))} over
						</span>
					) : null}
				</div>

				<div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container-high">
					<div
						className={cn(
							"h-full rounded-full transition-all",
							healthConfig.barClassName,
						)}
						style={{ width: `${barWidth}%` }}
					/>
				</div>

				<span className="block font-light text-neutral text-xs tabular-nums">
					{usedPercent}% used ·{" "}
					{remaining >= 0
						? `${formatCurrencyAmount(remaining)} remaining`
						: `${formatCurrencyAmount(Math.abs(remaining))} over limit`}
				</span>
			</div>

			<hr className="border-border" />

			<div className="flex items-center gap-x-3">
				<div className="flex flex-1 items-center gap-x-3">
					<Button
						type="button"
						variant="link"
						onClick={onViewLedger}
						className="h-auto px-0 text-primary text-sm"
					>
						View Ledger
					</Button>

					{isRecurring && onViewHistory && (
						<Button
							type="button"
							variant="link"
							onClick={onViewHistory}
							className="h-auto px-0 text-neutral text-sm hover:text-foreground"
						>
							History
						</Button>
					)}
				</div>

				<Button
					type="button"
					variant="link"
					onClick={onEdit}
					className="h-auto px-0 text-neutral text-sm"
				>
					Edit
				</Button>

				<Button
					type="button"
					variant="link"
					onClick={onDelete}
					className="h-auto px-0 text-neutral text-sm hover:text-error"
				>
					Delete
				</Button>
			</div>
		</div>
	);
};
