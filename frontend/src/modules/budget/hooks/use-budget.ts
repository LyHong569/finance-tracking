import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { mapApiCategory } from "@/modules/category/hooks/use-category";
import type { IApiCategory, ICategoryItem } from "@/modules/category/interface";
import type { IApiTransaction } from "@/modules/transactions/interface";
import { getErrorMessage } from "@/utils/errors";

import {
	getBudgetHealth,
	getCurrentPeriodWindow,
	isBudgetExpired,
} from "../constants";
import type {
	IApiBudget,
	IBudgetItem,
	IBudgetStats,
	TBudgetLifecycle,
	TBudgetPeriodFilter,
} from "../interface";
import type { BudgetFormOutput } from "./use-budget-form";

export const computeBudgetSpent = (
	budget: Pick<IBudgetItem, "period" | "startDate" | "endDate" | "categoryId">,
	transactions: IApiTransaction[],
	categoryParentMap: Map<string, string | null>,
): number => {
	const window = getCurrentPeriodWindow(budget);
	let total = 0;

	for (const tx of transactions) {
		if (tx.type !== "expense") continue;
		const txDate = dayjs(tx.createdAt).format("YYYY-MM-DD");
		if (txDate < window.startDate || txDate > window.endDate) continue;

		if (budget.categoryId) {
			const parentId = tx.categoryId
				? (categoryParentMap.get(tx.categoryId) ?? null)
				: null;
			if (
				tx.categoryId !== budget.categoryId &&
				parentId !== budget.categoryId
			) {
				continue;
			}
		}

		total += Number(tx.baseAmount);
	}

	return Math.round(total * 100) / 100;
};

const toBudgetItem = (
	budget: IApiBudget,
	categoryMap: Map<string, ICategoryItem>,
	categoryParentMap: Map<string, string | null>,
	expenseTransactions: IApiTransaction[],
): IBudgetItem => ({
	id: budget.id,
	name: budget.name,
	categoryId: budget.categoryId,
	categoryName: budget.categoryId
		? (categoryMap.get(budget.categoryId)?.name ?? null)
		: null,
	amount: Number(budget.amount),
	spent: computeBudgetSpent(budget, expenseTransactions, categoryParentMap),
	period: budget.period,
	startDate: budget.startDate,
	endDate: budget.endDate,
});

export const useBudget = () => {
	const [rawBudgets, setRawBudgets] = useState<IApiBudget[]>([]);
	const [expenseCategories, setExpenseCategories] = useState<ICategoryItem[]>(
		[],
	);
	const [expenseTransactions, setExpenseTransactions] = useState<
		IApiTransaction[]
	>([]);
	const [isLoading, setIsLoading] = useState(true);

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
		null,
	);
	const [selectedPeriod, setSelectedPeriod] =
		useState<TBudgetPeriodFilter>("all");
	const [selectedLifecycle, setSelectedLifecycle] =
		useState<TBudgetLifecycle>("active");

	const fetchData = useCallback(async (signal?: AbortSignal) => {
		setIsLoading(true);
		try {
			const [budgetsRes, categoriesRes, txRes] = await Promise.all([
				api.getPaginated<IApiBudget>("/api/budgets", { limit: 100 }, signal),
				api.get<IApiCategory[]>("/api/categories", { type: "expense" }, signal),
				api.getPaginated<IApiTransaction>(
					"/api/transactions",
					{ type: "expense", limit: 100 },
					signal,
				),
			]);
			setRawBudgets(budgetsRes.data);
			setExpenseCategories(categoriesRes.map(mapApiCategory));
			setExpenseTransactions(txRes.data);
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError") return;
			toast.error(getErrorMessage(error, "Failed to load budgets"));
		} finally {
			if (!signal?.aborted) setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		void fetchData(controller.signal);
		return () => controller.abort();
	}, [fetchData]);

	const budgets = useMemo<IBudgetItem[]>(() => {
		const categoryMap = new Map(expenseCategories.map((c) => [c.id, c]));
		const categoryParentMap = new Map(
			expenseCategories.map((c) => [c.id, c.parentId]),
		);
		return rawBudgets.map((b) =>
			toBudgetItem(b, categoryMap, categoryParentMap, expenseTransactions),
		);
	}, [rawBudgets, expenseCategories, expenseTransactions]);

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

	const createBudget = useCallback(async (values: BudgetFormOutput) => {
		try {
			const created = await api.post<IApiBudget>("/api/budgets", {
				name: values.name,
				amount: String(values.amount),
				period: values.period,
				startDate: values.startDate,
				...(values.categoryId ? { categoryId: values.categoryId } : {}),
				...(values.endDate ? { endDate: values.endDate } : {}),
			});
			setRawBudgets((prev) => [created, ...prev]);
			toast.success(`${created.name} budget created`);
			return true;
		} catch (error) {
			toast.error(getErrorMessage(error, "Failed to create budget"));
			return false;
		}
	}, []);

	const updateBudget = useCallback(
		async (id: string, values: BudgetFormOutput) => {
			try {
				const updated = await api.patch<IApiBudget>(`/api/budgets/${id}`, {
					name: values.name,
					amount: String(values.amount),
					period: values.period,
					startDate: values.startDate,
					...(values.categoryId ? { categoryId: values.categoryId } : {}),
					...(values.endDate ? { endDate: values.endDate } : {}),
				});
				setRawBudgets((prev) =>
					prev.map((budget) => (budget.id === id ? updated : budget)),
				);
				toast.success(`${updated.name} budget updated`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update budget"));
				return false;
			}
		},
		[],
	);

	const deleteBudget = useCallback(async (budget: IBudgetItem) => {
		try {
			await api.delete(`/api/budgets/${budget.id}`);
			setRawBudgets((prev) => prev.filter((item) => item.id !== budget.id));
			toast.success(`${budget.name} budget removed`);
		} catch (error) {
			toast.error(getErrorMessage(error, "Failed to remove budget"));
		}
	}, []);

	return {
		budgets,
		isLoading,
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
		refetch: fetchData,
	};
};
