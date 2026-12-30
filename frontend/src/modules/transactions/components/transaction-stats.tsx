import {
	IconArrowDown,
	IconArrowUp,
	IconBuildingBank,
} from "@tabler/icons-react";
import { cn } from "cn";

import type { TCurrencyCode } from "@/types/interface";
import { formatCurrencyAmount } from "@/utils/format-currency-amount";

interface Props {
	netCashFlow: number;
	totalIncome: number;
	totalExpense: number;
	baseCurrency?: TCurrencyCode;
}

export const TransactionStats: React.FC<Props> = ({
	netCashFlow,
	totalIncome,
	totalExpense,
	baseCurrency = "USD",
}) => {
	const formattedNet = `${netCashFlow === 0 ? "" : netCashFlow >= 0 ? "+" : "-"}${formatCurrencyAmount(Math.abs(netCashFlow), baseCurrency)}`;
	const formattedIncome = formatCurrencyAmount(totalIncome, baseCurrency);
	const formattedExpense = formatCurrencyAmount(totalExpense, baseCurrency);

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
								"mt-1 font-bold tabular-nums",
								netCashFlow === 0
									? "text-neutral"
									: netCashFlow < 0
										? "text-error"
										: "text-primary",
							)}
						>
							{formattedNet}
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
						<h2 className="mt-1 font-bold text-success tabular-nums">
							{formattedIncome}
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
						<h2 className="mt-1 font-bold text-error tabular-nums">
							{formattedExpense}
						</h2>
					</div>

					<IconArrowUp className="text-error" />
				</div>
			</div>
		</div>
	);
};
