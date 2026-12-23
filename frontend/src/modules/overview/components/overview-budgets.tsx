import type React from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import type { BudgetAtRisk } from "../interface";
import { OverviewSectionCard } from "./overview-section-card";

interface OverviewBudgetsProps {
	budgets: BudgetAtRisk[];
	onManageBudgets?: () => void;
}

export const OverviewBudgets: React.FC<OverviewBudgetsProps> = ({
	budgets,
	onManageBudgets,
}) => {
	return (
		<OverviewSectionCard
			title="Budgets At Risk"
			actionLabel="Manage Budgets"
			onActionClick={onManageBudgets}
		>
			<div className="space-y-4">
				{budgets.map((budget) => {
					const percentage = Math.min(
						Math.round((budget.spent / budget.limit) * 100),
						100,
					);
					const isOver = budget.status === "over";

					return (
						<div key={budget.id} className="space-y-1.5">
							<div className="flex items-center gap-x-2">
								<h5 className="font-medium text-sm">{budget.category}</h5>
								<Badge
									variant={isOver ? "destructive" : "secondary"}
									className={cn(
										!isOver && "bg-warning-container text-on-warning-container",
									)}
								>
									{isOver ? "Over Budget" : "Near Limit"}
								</Badge>
								<span className="flex-1 text-end text-sm tabular-nums">
									${budget.spent} / ${budget.limit}
								</span>
							</div>

							<div className="h-3 w-full overflow-hidden rounded-full bg-surface-container-high">
								<div
									className={cn(
										"h-full rounded-full transition-all",
										isOver ? "bg-error" : "bg-warning",
									)}
									style={{ width: `${percentage}%` }}
								/>
							</div>
						</div>
					);
				})}
			</div>
		</OverviewSectionCard>
	);
};
