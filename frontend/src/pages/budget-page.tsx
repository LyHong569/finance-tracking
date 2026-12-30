import { IconX } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { ROUTES } from "@/configs/routes";
import { useIsMobile } from "@/hooks/use-mobile";
import { BudgetCard } from "@/modules/budget/components/budget-card";
import { BudgetFiltersSection } from "@/modules/budget/components/budget-filters-section";
import { BudgetForm } from "@/modules/budget/components/budget-form";
import { BudgetHistoryDrawer } from "@/modules/budget/components/budget-history-drawer";
import { BudgetStatsSection } from "@/modules/budget/components/budget-stats-section";
import { useBudget } from "@/modules/budget/hooks/use-budget";
import type {
	BudgetFormInput,
	BudgetFormOutput,
} from "@/modules/budget/hooks/use-budget-form";
import type { IBudgetItem } from "@/modules/budget/interface";

type TBudgetDrawerState =
	| { mode: "create" }
	| { mode: "edit"; budget: IBudgetItem }
	| { mode: "history"; budget: IBudgetItem }
	| null;

export default function BudgetPage() {
	const navigate = useNavigate();
	const isMobile = useIsMobile();
	const swipeDirection = isMobile ? "down" : "right";

	const [drawerState, setDrawerState] = useState<TBudgetDrawerState>(null);

	const {
		expenseCategories,
		searchQuery,
		selectedCategoryId,
		selectedPeriod,
		selectedLifecycle,
		lifecycleCounts,
		stats,
		filteredBudgets,
		setSearchQuery,
		setSelectedCategoryId,
		setSelectedPeriod,
		setSelectedLifecycle,
		createBudget,
		updateBudget,
		deleteBudget,
	} = useBudget();

	const handleOpenCreate = () => {
		setDrawerState({ mode: "create" });
	};

	const handleOpenEdit = (budget: IBudgetItem) => {
		setDrawerState({ mode: "edit", budget });
	};

	const handleOpenHistory = (budget: IBudgetItem) => {
		setDrawerState({ mode: "history", budget });
	};

	const handleCloseDrawer = () => {
		setDrawerState(null);
	};

	const handleFormSubmit = async (values: BudgetFormOutput) => {
		if (!drawerState || drawerState.mode === "history") return;

		const ok =
			drawerState.mode === "edit"
				? await updateBudget(drawerState.budget.id, values)
				: await createBudget(values);
		if (ok) setDrawerState(null);
	};

	const isEditing = drawerState?.mode === "edit";
	const isHistory = drawerState?.mode === "history";
	const formDefaultValues: Partial<BudgetFormInput> | undefined =
		drawerState?.mode === "edit"
			? {
					name: drawerState.budget.name,
					categoryId: drawerState.budget.categoryId,
					amount: drawerState.budget.amount,
					period: drawerState.budget.period,
					startDate: drawerState.budget.startDate,
					endDate: drawerState.budget.endDate ?? "",
				}
			: undefined;

	return (
		<div className="space-y-5">
			<BudgetStatsSection stats={stats} />

			<BudgetFiltersSection
				searchQuery={searchQuery}
				onSearchChange={setSearchQuery}
				categories={expenseCategories}
				selectedCategoryId={selectedCategoryId}
				onCategoryChange={setSelectedCategoryId}
				selectedPeriod={selectedPeriod}
				onPeriodChange={setSelectedPeriod}
				selectedLifecycle={selectedLifecycle}
				onLifecycleChange={setSelectedLifecycle}
				lifecycleCounts={lifecycleCounts}
				onAddBudget={handleOpenCreate}
			/>

			{filteredBudgets.length > 0 ? (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
					{filteredBudgets.map((budget) => (
						<BudgetCard
							key={budget.id}
							budget={budget}
							onViewLedger={() => navigate({ to: ROUTES.TRANSACTIONS })}
							onViewHistory={() => handleOpenHistory(budget)}
							onEdit={() => handleOpenEdit(budget)}
							onDelete={() => deleteBudget(budget)}
						/>
					))}
				</div>
			) : (
				<div className="rounded-xl border border-border bg-card p-10 text-center">
					<p className="text-neutral text-sm">
						No {selectedLifecycle} budgets match your current filters.
					</p>
				</div>
			)}

			<Drawer
				open={drawerState !== null}
				onOpenChange={(open) => {
					if (!open) handleCloseDrawer();
				}}
				showSwipeHandle={isMobile}
				swipeDirection={swipeDirection}
			>
				<DrawerContent className="overflow-hidden">
					<DrawerHeader>
						<div>
							<DrawerTitle>
								{isHistory
									? `${drawerState.budget.name} History`
									: isEditing
										? "Edit Budget"
										: "New Budget"}
							</DrawerTitle>
							<DrawerDescription>
								{isHistory
									? "Review past periods and see whether spending stayed within limit."
									: isEditing
										? "Update budget limit, category, period, or date range."
										: "Create a spending envelope to keep track of your expenses."}
							</DrawerDescription>
						</div>
						<DrawerClose
							render={
								<Button
									variant="ghost"
									size="icon"
									className="size-8 rounded-full text-neutral hover:text-foreground"
								/>
							}
						>
							<IconX className="size-4" />
							<span className="sr-only">Close</span>
						</DrawerClose>
					</DrawerHeader>

					{drawerState?.mode === "history" ? (
						<BudgetHistoryDrawer
							budget={drawerState.budget}
							onViewLedger={() => {
								handleCloseDrawer();
								navigate({ to: ROUTES.TRANSACTIONS });
							}}
							onClose={handleCloseDrawer}
						/>
					) : (
						drawerState && (
							<BudgetForm
								key={
									drawerState.mode === "edit"
										? drawerState.budget.id
										: "create-budget"
								}
								defaultValues={formDefaultValues}
								categories={expenseCategories}
								submitLabel={isEditing ? "Save Changes" : "Create Budget"}
								onSubmit={handleFormSubmit}
								onCancel={handleCloseDrawer}
							/>
						)
					)}
				</DrawerContent>
			</Drawer>
		</div>
	);
}
