import {
	IconArrowDown,
	IconArrowUp,
	IconBuildingBank,
} from "@tabler/icons-react";
import { cn } from "cn";

interface Props {
	netCashFlow: number;
	totalIncome: number;
	totalExpense: number;
}

export const TransactionStats: React.FC<Props> = ({
	netCashFlow,
	totalIncome,
	totalExpense,
}) => {
	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div className="rounded-xl border border-border bg-card p-4">
				<div className="flex items-center justify-between">
					<div>
						<span className="font-medium text-neutral text-xs uppercase tracking-wider">
							Net CashFlow
						</span>
						<h2
							className={cn(
								"mt-1 font-bold",
								netCashFlow < 0 ? "text-error" : "text-primary",
							)}
						>
							{netCashFlow.toLocaleString("en-US", {
								style: "currency",
								currency: "USD",
								minimumFractionDigits: 2,
								maximumFractionDigits: 2,
								signDisplay: "always",
							})}
						</h2>
					</div>

					<IconBuildingBank className="text-primary" />
				</div>
			</div>
			<div className="rounded-xl border border-border bg-card p-4">
				<div className="flex items-center justify-between">
					<div>
						<span className="font-medium text-neutral text-xs uppercase tracking-wider">
							Total Income
						</span>
						<h2 className="mt-1 font-bold text-success">
							{totalIncome.toLocaleString("en-US", {
								style: "currency",
								currency: "USD",
								minimumFractionDigits: 2,
								maximumFractionDigits: 2,
							})}
						</h2>
					</div>

					<IconArrowDown className="text-success" />
				</div>
			</div>
			<div className="rounded-xl border border-border bg-card p-4">
				<div className="flex items-center justify-between">
					<div>
						<span className="font-medium text-neutral text-xs uppercase tracking-wider">
							Total Expense
						</span>
						<h2 className="mt-1 font-bold text-error">
							{totalExpense.toLocaleString("en-US", {
								style: "currency",
								currency: "USD",
								minimumFractionDigits: 2,
								maximumFractionDigits: 2,
							})}
						</h2>
					</div>

					<IconArrowUp className="text-error" />
				</div>
			</div>
		</div>
	);
};
