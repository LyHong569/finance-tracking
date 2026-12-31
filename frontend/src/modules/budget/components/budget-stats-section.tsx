import { cn } from "cn";
import type React from "react";

import { Badge } from "@/components/ui/badge";
import { formatCurrencyAmount } from "@/utils/format-currency-amount";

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

export const BudgetStatsSection: React.FC<IBudgetStats> = (props) => {
	const {
		totalBudgeted,
		totalSpent,
		remaining,
		utilizationPercent,
		activeCount,
		onTrackCount,
		nearLimitCount,
		overLimitCount,
		daysLeftInMonth,
		currentMonthLabel,
	} = props;

	return (
		<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
			<div className="space-y-1 rounded-xl border border-border bg-card p-5">
				<h6 className="font-normal text-neutral text-sm">Total Budgeted</h6>
				<h2 className="font-medium text-3xl tabular-nums">
					{formatCurrencyAmount(totalBudgeted)}
				</h2>
				<span className="font-light text-neutral text-sm">
					{activeCount === 1
						? "1 active envelope"
						: `${activeCount} active envelopes`}
				</span>
			</div>

			<div className="space-y-1 rounded-xl border border-border bg-card p-5">
				<h6 className="font-normal text-neutral text-sm">Total Spent</h6>
				<h2 className="font-medium text-3xl tabular-nums">
					{formatCurrencyAmount(totalSpent)}
				</h2>
				<span className="font-light text-neutral text-sm tabular-nums">
					{utilizationPercent.toFixed(1)}% utilized
				</span>
			</div>

			<div className="space-y-1 rounded-xl border border-border bg-card p-5">
				<h6 className="font-normal text-neutral text-sm">Remaining</h6>
				<h2
					className={cn(
						"font-medium text-3xl tabular-nums",
						remaining < 0 ? "text-error" : "text-primary",
					)}
				>
					{formatCurrencyAmount(remaining)}
				</h2>
				<span className="font-light text-neutral text-sm">
					{daysLeftInMonth === 1
						? `1 day left in ${currentMonthLabel}`
						: `${daysLeftInMonth} days left in ${currentMonthLabel}`}
				</span>
			</div>

			<div className="space-y-2 rounded-xl border border-border bg-card p-5">
				<h6 className="font-normal text-neutral text-sm">Budget Health</h6>
				<div className="flex flex-wrap gap-2 pt-1">
					<Badge className="bg-primary text-primary-foreground">
						{onTrackCount} On Track
					</Badge>
					<Badge className="bg-warning text-on-warning">
						{nearLimitCount} Near Limit
					</Badge>
					<Badge className="bg-error text-on-error">
						{overLimitCount} Over Limit
					</Badge>
				</div>
			</div>
		</div>
	);
};
