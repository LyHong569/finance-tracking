import type React from "react";

import { ROUTES } from "@/configs/routes";
import { cn } from "@/lib/utils";

import type { RecentTransaction } from "../interface";
import { OverviewSectionCard } from "./overview-section-card";

interface OverviewRecentTransactionsProps {
	transactions: RecentTransaction[];
}

export const OverviewRecentTransactions: React.FC<
	OverviewRecentTransactionsProps
> = ({ transactions }) => {
	return (
		<OverviewSectionCard
			title="Recent Transactions"
			actionLabel="View all transactions"
			actionTo={ROUTES.TRANSACTIONS}
		>
			<div className="divide-y divide-border">
				{transactions.map((tx) => {
					const Icon = tx.icon;
					const isIncome = tx.type === "income";

					return (
						<div
							key={tx.id}
							className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
						>
							<div
								className={cn(
									"shrink-0 rounded-full p-2.5",
									isIncome
										? "bg-success-container text-on-success-container"
										: "bg-error/15 text-error",
								)}
							>
								<Icon className="size-5" />
							</div>

							<div className="min-w-0 flex-1">
								<p className="truncate font-medium text-foreground text-sm">
									{tx.title}
								</p>
								<span className="text-neutral text-xs">{tx.subtitle}</span>
							</div>

							<div className="shrink-0 text-end tabular-nums">
								<p
									className={cn(
										"font-medium text-sm",
										isIncome ? "text-success" : "text-error",
									)}
								>
									{tx.amount}
								</p>
								{tx.exchangeAmount && (
									<span className="font-light text-neutral text-xs">
										≈ {tx.exchangeAmount}
									</span>
								)}
							</div>
						</div>
					);
				})}
			</div>
		</OverviewSectionCard>
	);
};
