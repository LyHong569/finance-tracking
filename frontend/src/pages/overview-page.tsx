import { StatCard } from "@/components/molecules/stat-card";
import { OverviewBudgets } from "@/modules/overview/components/overview-budgets";
import { OverviewExpenseBreakdownChart } from "@/modules/overview/components/overview-expense-breakdown-chart";
import { OverviewIncomeExpenseChart } from "@/modules/overview/components/overview-income-expense-chart";
import { OverviewRecentTransactions } from "@/modules/overview/components/overview-recent-transactions";
import { OverviewWallets } from "@/modules/overview/components/overview-wallets";
import {
	BUDGETS_AT_RISK,
	CASHFLOW_TREND_BY_RANGE,
	EXPENSE_BREAKDOWN_DATA,
	OVERVIEW_STATS,
	OVERVIEW_WALLETS,
	RECENT_TRANSACTIONS,
} from "@/modules/overview/constants";

export default function OverviewPage() {
	return (
		<div className="space-y-5">
			<section className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
				{OVERVIEW_STATS.map((stat) => (
					<StatCard key={stat.label} {...stat} />
				))}
			</section>

			<section className="grid gap-5 lg:grid-cols-3">
				<OverviewIncomeExpenseChart
					dataByRange={CASHFLOW_TREND_BY_RANGE}
					className="lg:col-span-2"
				/>
				<OverviewExpenseBreakdownChart data={EXPENSE_BREAKDOWN_DATA} />
			</section>

			<section className="grid gap-5 lg:grid-cols-2">
				<div className="space-y-5">
					<OverviewWallets wallets={OVERVIEW_WALLETS} />
					<OverviewBudgets
						budgets={BUDGETS_AT_RISK}
						onManageBudgets={() => {}}
					/>
				</div>

				<OverviewRecentTransactions transactions={RECENT_TRANSACTIONS} />
			</section>
		</div>
	);
}
