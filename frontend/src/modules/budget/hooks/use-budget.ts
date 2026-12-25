import dayjs from "dayjs";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { CATEGORIES } from "@/modules/category/constants";

import { BUDGETS, getBudgetHealth, isBudgetExpired } from "../constants";
import type {
	IBudgetItem,
	IBudgetStats,
	TBudgetLifecycle,
	TBudgetPeriodFilter,
} from "../interface";
import type { BudgetFormOutput } from "./use-budget-form";

interface IUseBudgetOptions {
	initialData?: IBudgetItem[];
}

export const useBudget = (options: IUseBudgetOptions = {}) => {
	const { initialData = BUDGETS } = options;

	const [budgets, setBudgets] = useState<IBudgetItem[]>(initialData);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
		null,
	);
	const [selectedPeriod, setSelectedPeriod] =
		useState<TBudgetPeriodFilter>("all");
	const [selectedLifecycle, setSelectedLifecycle] =
		useState<TBudgetLifecycle>("active");

	const expenseCategories = useMemo(
		() =>
			CATEGORIES.filter(
				(category) => category.type === "expense" && !category.isArchived,
			),
		[],
	);

	const lifecycleCounts = useMemo(
		() =>
			budgets.reduce<Record<TBudgetLifecycle, number>>(
				(counts, budget) => {
					if (isBudgetExpired(budget)) {
						counts.expired += 1;
					} else {
						counts.active += 1;
					}
					return counts;
				},
				{ active: 0, expired: 0 },
			),
		[budgets],
	);

	const stats = useMemo<IBudgetStats>(() => {
		const activeBudgets = budgets.filter((budget) => !isBudgetExpired(budget));

		let totalBudgeted = 0;
		let totalSpent = 0;
		let onTrackCount = 0;
		let nearLimitCount = 0;
		let overLimitCount = 0;

		for (const budget of activeBudgets) {
			totalBudgeted += budget.amount;
			totalSpent += budget.spent;

			const health = getBudgetHealth(budget.spent, budget.amount);
			if (health === "over") overLimitCount += 1;
			else if (health === "near") nearLimitCount += 1;
			else onTrackCount += 1;
		}

		const remaining = totalBudgeted - totalSpent;
		const utilizationPercent =
			totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0;

		const today = dayjs();
		const daysLeftInMonth = Math.max(
			0,
			today.endOf("month").diff(today.startOf("day"), "day"),
		);

		return {
			totalBudgeted,
			totalSpent,
			remaining,
			utilizationPercent,
			activeCount: activeBudgets.length,
			onTrackCount,
			nearLimitCount,
			overLimitCount,
			daysLeftInMonth,
			currentMonthLabel: today.format("MMM"),
		};
	}, [budgets]);

	const filteredBudgets = useMemo(() => {
		const query = searchQuery.trim().toLowerCase();

		return budgets.filter((budget) => {
			const expired = isBudgetExpired(budget);
			const matchesLifecycle =
				selectedLifecycle === "expired" ? expired : !expired;

			const matchesPeriod =
				selectedPeriod === "all" || budget.period === selectedPeriod;

			const matchesCategory =
				!selectedCategoryId || budget.categoryId === selectedCategoryId;

			const matchesSearch =
				!query ||
				budget.name.toLowerCase().includes(query) ||
				(budget.categoryName?.toLowerCase().includes(query) ?? false);

			return (
				matchesLifecycle && matchesPeriod && matchesCategory && matchesSearch
			);
		});
	}, [
		budgets,
		searchQuery,
		selectedCategoryId,
		selectedPeriod,
		selectedLifecycle,
	]);

	const resolveCategoryName = useCallback(
		(categoryId: string | null) => {
			if (!categoryId) return null;
			return (
				expenseCategories.find((cat) => cat.id === categoryId)?.name ?? null
			);
		},
		[expenseCategories],
	);

	const createBudget = useCallback(
		(values: BudgetFormOutput) => {
			const created: IBudgetItem = {
				id: `budget-${Date.now()}`,
				name: values.name,
				categoryId: values.categoryId,
				categoryName: resolveCategoryName(values.categoryId),
				amount: values.amount,
				spent: 0,
				period: values.period,
				startDate: values.startDate,
				endDate: values.endDate || null,
			};
			setBudgets((prev) => [created, ...prev]);
			toast.success(`${created.name} budget created`);
		},
		[resolveCategoryName],
	);

	const updateBudget = useCallback(
		(id: string, values: BudgetFormOutput) => {
			setBudgets((prev) =>
				prev.map((budget) =>
					budget.id === id
						? {
								...budget,
								name: values.name,
								categoryId: values.categoryId,
								categoryName: resolveCategoryName(values.categoryId),
								amount: values.amount,
								period: values.period,
								startDate: values.startDate,
								endDate: values.endDate || null,
							}
						: budget,
				),
			);
			toast.success(`${values.name} budget updated`);
		},
		[resolveCategoryName],
	);

	const deleteBudget = useCallback((budget: IBudgetItem) => {
		setBudgets((prev) => prev.filter((item) => item.id !== budget.id));
		toast.success(`${budget.name} budget removed`, {
			action: {
				label: "Undo",
				onClick: () => setBudgets((prev) => [budget, ...prev]),
			},
		});
	}, []);

	return {
		budgets,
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
	};
};
