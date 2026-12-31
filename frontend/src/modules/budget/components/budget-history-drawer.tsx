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
	getBudgetHistory,
} from "../constants";
import { useGetBudgetHistory } from "../hooks/use-get-budget-history";
import type { IBudgetItem, IBudgetPeriodHistoryItem } from "../interface";

export interface IBudgetHistoryDrawerProps {
	budget: IBudgetItem;
	onViewLedger: (period: IBudgetPeriodHistoryItem) => void;
	onClose: () => void;
}

export const BudgetHistoryDrawer: React.FC<IBudgetHistoryDrawerProps> = ({
	budget,
	onViewLedger,
	onClose,
}) => {
	const historyQuery = useGetBudgetHistory(budget.id);
	const history: IBudgetPeriodHistoryItem[] = historyQuery.data?.periods
		? historyQuery.data.periods.map((period) => ({
				startDate: period.startDate,
				endDate: period.endDate,
				label: period.label,
				isCurrent: period.isCurrent,
				amount: Number(period.amount),
				spent: Number(period.spent),
			}))
		: getBudgetHistory(budget);
	const overLimitCount = history.filter(
		(item) => getBudgetHealth(item.spent, item.amount) === "over",
	).length;
	const periodLabel = BUDGET_PERIOD_LABELS[budget.period];

	return (
		<div className="flex h-full flex-col justify-between overflow-hidden">
			<div className="space-y-4 overflow-y-auto p-4 sm:p-6">
				<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background p-3.5 text-xs">
					<div className="space-y-0.5">
						<p className="font-medium text-foreground text-sm">
							{formatCurrencyAmount(budget.amount)}{" "}
							<span className="font-normal text-neutral">
								/ {periodLabel.toLowerCase()}
							</span>
						</p>
						<p className="text-neutral">
							{budget.categoryName ?? "All Expense Categories"} · Active since{" "}
							{dayjs(budget.startDate).format("MMM D, YYYY")}
						</p>
					</div>
					<div className="text-right text-neutral tabular-nums">
						<p>
							{history.length} {history.length === 1 ? "period" : "periods"}
						</p>
						<p className={overLimitCount > 0 ? "text-error" : "text-primary"}>
							{overLimitCount === 0
								? "Never over limit"
								: `${overLimitCount} over limit`}
						</p>
					</div>
				</div>

				<div className="space-y-3">
					{history.map((item) => {
						const health = getBudgetHealth(item.spent, item.amount);
						const healthConfig = BUDGET_HEALTH_CONFIG[health];
						const usedPercent =
							item.amount > 0
								? Math.round((item.spent / item.amount) * 100)
								: 0;
						const barWidth = Math.min(100, Math.max(0, usedPercent));
						const remaining = item.amount - item.spent;

						return (
							<div
								key={`${item.startDate}-${item.endDate}`}
								className="space-y-2.5 rounded-xl border border-border bg-card p-4"
							>
								<div className="flex items-start justify-between gap-2">
									<div className="min-w-0">
										<div className="flex items-center gap-2">
											<h5 className="font-medium text-sm">{item.label}</h5>
											{item.isCurrent && (
												<Badge
													variant="outline"
													className="border-primary/40 text-[11px] text-primary"
												>
													Current
												</Badge>
											)}
										</div>
										<span className="font-light text-neutral text-xs">
											{dayjs(item.startDate).format("MMM D")} –{" "}
											{dayjs(item.endDate).format("MMM D, YYYY")}
										</span>
									</div>

									<Badge
										className={cn("shrink-0", healthConfig.badgeClassName)}
									>
										{healthConfig.label}
									</Badge>
								</div>

								<div className="space-y-1.5">
									<div className="flex items-baseline justify-between gap-2 text-sm tabular-nums">
										<span className="font-medium">
											{formatCurrencyAmount(item.spent)}{" "}
											<span className="font-normal text-neutral text-xs">
												/ {formatCurrencyAmount(item.amount)}
											</span>
										</span>
										<span
											className={cn(
												"text-xs",
												remaining < 0 ? "text-error" : "text-neutral",
											)}
										>
											{usedPercent}% ·{" "}
											{remaining >= 0
												? `${formatCurrencyAmount(remaining)} left`
												: `${formatCurrencyAmount(Math.abs(remaining))} over`}
										</span>
									</div>

									<div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
										<div
											className={cn(
												"h-full rounded-full transition-all",
												healthConfig.barClassName,
											)}
											style={{ width: `${barWidth}%` }}
										/>
									</div>
								</div>

								<div className="flex justify-end">
									<Button
										type="button"
										variant="link"
										onClick={() => onViewLedger(item)}
										className="h-auto px-0 text-primary text-xs"
									>
										View Ledger
									</Button>
								</div>
							</div>
						);
					})}
				</div>
			</div>

			<div className="flex items-center justify-end border-border border-t bg-neutral-50/50 p-4 dark:bg-neutral-900/50">
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={onClose}
					className="h-9 px-4 text-xs"
				>
					Close
				</Button>
			</div>
		</div>
	);
};
