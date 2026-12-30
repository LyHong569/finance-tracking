import { useNavigate } from "@tanstack/react-router";

import { StatCard } from "@/components/molecules/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/configs/routes";
import { OverviewBudgets } from "@/modules/overview/components/overview-budgets";
import { OverviewExpenseBreakdownChart } from "@/modules/overview/components/overview-expense-breakdown-chart";
import { OverviewIncomeExpenseChart } from "@/modules/overview/components/overview-income-expense-chart";
import { OverviewRecentTransactions } from "@/modules/overview/components/overview-recent-transactions";
import { OverviewWallets } from "@/modules/overview/components/overview-wallets";
import { useOverview } from "@/modules/overview/hooks/use-overview";

export default function OverviewPage() {
	const navigate = useNavigate();
	const {
		isLoading,
		stats,
		overviewWallets,
		budgetsAtRisk,
		recentTransactions,
		cashflowTrendByRange,
		expenseBreakdown,
		expensePeriodLabel,
	} = useOverview();

	if (isLoading) {
		return (
			<div className="space-y-5">
				<section className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
					<Skeleton className="h-32 rounded-xl" />
					<Skeleton className="h-32 rounded-xl" />
					<Skeleton className="h-32 rounded-xl" />
					<Skeleton className="h-32 rounded-xl" />
				</section>
				<section className="grid gap-5 lg:grid-cols-3">
					<Skeleton className="h-88 rounded-xl lg:col-span-2" />
					<Skeleton className="h-88 rounded-xl" />
				</section>
			</div>
		);
	}

	return (
		<div className="space-y-5">
			<section className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
				{stats.map((stat) => (
					<StatCard key={stat.label} {...stat} />
				))}
			</section>

			<section className="grid gap-5 lg:grid-cols-3">
				<OverviewIncomeExpenseChart
					dataByRange={cashflowTrendByRange}
					className="lg:col-span-2"
				/>
				<OverviewExpenseBreakdownChart
					data={expenseBreakdown}
					periodLabel={expensePeriodLabel}
				/>
			</section>

			<section className="grid gap-5 lg:grid-cols-2">
				<div className="space-y-5">
					<OverviewWallets wallets={overviewWallets} />
					<OverviewBudgets
						budgets={budgetsAtRisk}
						onManageBudgets={() => navigate({ to: ROUTES.BUDGETS })}
					/>
				</div>

				<OverviewRecentTransactions transactions={recentTransactions} />
			</section>
		</div>
	);
}
