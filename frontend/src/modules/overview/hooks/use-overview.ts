import {
	IconBuildingBank,
	IconPigMoney,
	IconTrendingDown,
	IconTrendingUp,
	IconWallet,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import type { StatCardProps } from "@/components/molecules/stat-card";
import { api } from "@/lib/api";
import { getBudgetHealth, isBudgetExpired } from "@/modules/budget/constants";
import { computeBudgetSpent } from "@/modules/budget/hooks/use-budget";
import type { IApiBudget } from "@/modules/budget/interface";
import { CATEGORY_ICON_MAP } from "@/modules/category/constants";
import type {
	IApiCategory,
	TCategoryIconKey,
} from "@/modules/category/interface";
import type { IApiExchangeRate } from "@/modules/exchange-rate/interface";
import type { IApiUserSettings } from "@/modules/profile/interface";
import type { IApiTransaction } from "@/modules/transactions/interface";
import type { IApiWallet } from "@/modules/wallet/interface";
import type { TCurrencyCode } from "@/types/interface";
import { getErrorMessage } from "@/utils/errors";
import { formatCurrencyAmount } from "@/utils/format-currency-amount";

import type {
	BudgetAtRisk,
	CashflowRange,
	CashflowTrendPoint,
	ExpenseBreakdownItem,
	OverviewWallet,
	RecentTransaction,
} from "../interface";

const resolveLatestRate = (
	from: TCurrencyCode,
	to: TCurrencyCode,
	rates: IApiExchangeRate[],
): number | null => {
	if (from === to) return 1;
	const sorted = [...rates].sort((a, b) =>
		b.effectiveDate.localeCompare(a.effectiveDate),
	);
	const direct = sorted.find((r) => r.baseCode === from && r.quoteCode === to);
	if (direct) return Number(direct.rate);

	const inverse = sorted.find((r) => r.baseCode === to && r.quoteCode === from);
	if (inverse && Number(inverse.rate) > 0) return 1 / Number(inverse.rate);

	return null;
};

const formatPercentDelta = (
	current: number,
	previous: number,
	label: string,
) => {
	if (previous <= 0) {
		return current > 0 ? `New this month` : `No activity vs ${label}`;
	}
	const diffPct = ((current - previous) / previous) * 100;
	const sign = diffPct >= 0 ? "+" : "";
	return `${sign}${diffPct.toFixed(1)}% vs ${label}`;
};

export const useOverview = () => {
	const [wallets, setWallets] = useState<IApiWallet[]>([]);
	const [transactions, setTransactions] = useState<IApiTransaction[]>([]);
	const [budgets, setBudgets] = useState<IApiBudget[]>([]);
	const [categories, setCategories] = useState<IApiCategory[]>([]);
	const [rates, setRates] = useState<IApiExchangeRate[]>([]);
	const [baseCurrency, setBaseCurrency] = useState<TCurrencyCode>("USD");
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const controller = new AbortController();
		setIsLoading(true);

		// shortcut: aggregates overview metrics client-side from latest 100 transactions/budgets; add a dedicated backend summary endpoint when history scales.
		Promise.all([
			api.get<IApiWallet[]>("/api/wallets", undefined, controller.signal),
			api.getPaginated<IApiTransaction>(
				"/api/transactions",
				{ limit: 100 },
				controller.signal,
			),
			api.getPaginated<IApiBudget>(
				"/api/budgets",
				{ limit: 100 },
				controller.signal,
			),
			api.get<IApiCategory[]>("/api/categories", undefined, controller.signal),
			api.getPaginated<IApiExchangeRate>(
				"/api/exchange-rates",
				{ limit: 100 },
				controller.signal,
			),
			api.get<IApiUserSettings>(
				"/api/user-settings",
				undefined,
				controller.signal,
			),
		])
			.then(([wals, txRes, budRes, cats, rateRes, settings]) => {
				setWallets(wals);
				setTransactions(txRes.data);
				setBudgets(budRes.data);
				setCategories(cats);
				setRates(rateRes.data);
				setBaseCurrency(settings.baseCurrency);
			})
			.catch((error) => {
				if (error instanceof DOMException && error.name === "AbortError")
					return;
				toast.error(getErrorMessage(error, "Failed to load overview data"));
			})
			.finally(() => {
				if (!controller.signal.aborted) setIsLoading(false);
			});

		return () => controller.abort();
	}, []);

	const computed = useMemo(() => {
		const now = dayjs();
		const thisMonth = now.format("YYYY-MM");
		const prevMonth = now.subtract(1, "month");
		const prevMonthKey = prevMonth.format("YYYY-MM");
		const prevMonthLabel = prevMonth.format("MMM");

		const categoryMap = new Map(categories.map((c) => [c.id, c]));
		const categoryParentMap = new Map(
			categories.map((c) => [c.id, c.parentId]),
		);
		const walletMap = new Map(wallets.map((w) => [w.id, w]));

		let netWorth = 0;
		const overviewWallets: OverviewWallet[] = wallets.map((w) => {
			const bal = Number(w.balance);
			const rate = resolveLatestRate(w.currency, baseCurrency, rates);
			const inBase = rate !== null ? bal * rate : null;
			if (inBase !== null) netWorth += inBase;

			return {
				id: w.id,
				label: w.name,
				amount: formatCurrencyAmount(bal, w.currency),
				currencyCode: w.currency,
				exchangeAmount:
					w.currency !== baseCurrency && inBase !== null
						? formatCurrencyAmount(inBase, baseCurrency)
						: undefined,
			};
		});

		let monthlyIncome = 0;
		let monthlyExpense = 0;
		let prevIncome = 0;
		let prevExpense = 0;

		const expenseByCategory = new Map<
			string,
			{ name: string; amount: number }
		>();

		for (const tx of transactions) {
			if (tx.type === "transfer") continue;
			const monthKey = dayjs(tx.createdAt).format("YYYY-MM");
			const baseAmt = Number(tx.baseAmount);

			if (monthKey === thisMonth) {
				if (tx.type === "income") {
					monthlyIncome += baseAmt;
				} else {
					monthlyExpense += baseAmt;
					const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : null;
					const key = cat?.id ?? "uncategorized";
					const existing = expenseByCategory.get(key);
					if (existing) {
						existing.amount += baseAmt;
					} else {
						expenseByCategory.set(key, {
							name: cat?.name ?? "Uncategorized",
							amount: baseAmt,
						});
					}
				}
			} else if (monthKey === prevMonthKey) {
				if (tx.type === "income") prevIncome += baseAmt;
				else prevExpense += baseAmt;
			}
		}

		const monthlyNetSaving = monthlyIncome - monthlyExpense;
		const prevNetSaving = prevIncome - prevExpense;

		const stats: StatCardProps[] = [
			{
				label: "Net Worth",
				value: formatCurrencyAmount(netWorth, baseCurrency),
				description: `${wallets.length} active wallet${wallets.length === 1 ? "" : "s"}`,
				icon: IconBuildingBank,
				isUpTrending: netWorth >= 0,
			},
			{
				label: "Monthly Income",
				value: formatCurrencyAmount(monthlyIncome, baseCurrency),
				description: formatPercentDelta(
					monthlyIncome,
					prevIncome,
					prevMonthLabel,
				),
				icon: IconTrendingUp,
				isUpTrending: monthlyIncome >= prevIncome,
			},
			{
				label: "Monthly Expense",
				value: formatCurrencyAmount(monthlyExpense, baseCurrency),
				description: formatPercentDelta(
					monthlyExpense,
					prevExpense,
					prevMonthLabel,
				),
				icon: IconTrendingDown,
				isUpTrending: monthlyExpense <= prevExpense,
			},
			{
				label: "Monthly Net Saving",
				value: formatCurrencyAmount(monthlyNetSaving, baseCurrency),
				description: formatPercentDelta(
					monthlyNetSaving,
					prevNetSaving,
					prevMonthLabel,
				),
				icon: IconPigMoney,
				isUpTrending: monthlyNetSaving >= 0,
			},
		];

		const budgetsAtRisk: BudgetAtRisk[] = budgets
			.filter(
				(b) =>
					!isBudgetExpired({
						...b,
						amount: Number(b.amount),
						spent: 0,
						categoryName: null,
					}),
			)
			.map((b) => {
				const limit = Number(b.amount);
				const spent = computeBudgetSpent(b, transactions, categoryParentMap);
				const health = getBudgetHealth(spent, limit);
				return {
					id: b.id,
					category: b.name,
					spent,
					limit,
					health,
				};
			})
			.filter((b) => b.health === "over" || b.health === "near")
			.sort(
				(a, b) =>
					b.spent / Math.max(b.limit, 1) - a.spent / Math.max(a.limit, 1),
			)
			.map(({ health, ...rest }) => ({
				...rest,
				status: health === "over" ? "over" : "near",
			}));

		const recentTransactions: RecentTransaction[] = transactions
			.filter(
				(tx): tx is IApiTransaction & { type: "income" | "expense" } =>
					tx.type !== "transfer",
			)
			.slice(0, 5)
			.map((tx) => {
				const cat = tx.categoryId ? categoryMap.get(tx.categoryId) : null;
				const wallet = walletMap.get(tx.walletId);
				const icon =
					cat?.icon && cat.icon in CATEGORY_ICON_MAP
						? CATEGORY_ICON_MAP[cat.icon as TCategoryIconKey].icon
						: IconWallet;
				const sign = tx.type === "income" ? "+" : "-";
				const amt = Number(tx.amount);
				const baseAmt = Number(tx.baseAmount);
				const titleParts = [cat?.name ?? "Transaction", tx.note].filter(
					Boolean,
				);

				return {
					id: tx.id,
					title: titleParts.join(" · "),
					subtitle: `${wallet?.name ?? "Wallet"} · ${dayjs(tx.createdAt).format("MMM DD, YYYY")}`,
					amount: `${sign}${formatCurrencyAmount(amt, tx.currency)}`,
					exchangeAmount:
						tx.currency !== baseCurrency
							? `${sign}${formatCurrencyAmount(baseAmt, baseCurrency)}`
							: undefined,
					type: tx.type,
					icon,
				};
			});

		// Build 4w, 6m, 1y cashflow series
		const buildMonthlySeries = (months: number): CashflowTrendPoint[] => {
			const buckets: { key: string; point: CashflowTrendPoint }[] = [];
			for (let i = months - 1; i >= 0; i--) {
				const d = now.subtract(i, "month");
				buckets.push({
					key: d.format("YYYY-MM"),
					point: {
						label: d.format("MMM"),
						income: 0,
						expense: 0,
						isCurrent: i === 0,
					},
				});
			}
			const bucketMap = new Map(buckets.map((b) => [b.key, b.point]));
			for (const tx of transactions) {
				if (tx.type === "transfer") continue;
				const p = bucketMap.get(dayjs(tx.createdAt).format("YYYY-MM"));
				if (!p) continue;
				const amt = Number(tx.baseAmount);
				if (tx.type === "income") p.income += amt;
				else p.expense += amt;
			}
			return buckets.map(({ point }) => ({
				...point,
				income: Math.round(point.income * 100) / 100,
				expense: Math.round(point.expense * 100) / 100,
			}));
		};

		const buildWeeklySeries = (): CashflowTrendPoint[] => {
			const buckets: {
				start: dayjs.Dayjs;
				end: dayjs.Dayjs;
				point: CashflowTrendPoint;
			}[] = [];
			for (let i = 3; i >= 0; i--) {
				const end = now.endOf("day").subtract(i * 7, "day");
				const start = end.subtract(6, "day").startOf("day");
				buckets.push({
					start,
					end,
					point: {
						label: `W${4 - i}`,
						income: 0,
						expense: 0,
						isCurrent: i === 0,
					},
				});
			}
			for (const tx of transactions) {
				if (tx.type === "transfer") continue;
				const d = dayjs(tx.createdAt);
				const bucket = buckets.find(
					(b) => !d.isBefore(b.start) && !d.isAfter(b.end),
				);
				if (!bucket) continue;
				const amt = Number(tx.baseAmount);
				if (tx.type === "income") bucket.point.income += amt;
				else bucket.point.expense += amt;
			}
			return buckets.map(({ point }) => ({
				...point,
				income: Math.round(point.income * 100) / 100,
				expense: Math.round(point.expense * 100) / 100,
			}));
		};

		const cashflowTrendByRange: Record<CashflowRange, CashflowTrendPoint[]> = {
			"4w": buildWeeklySeries(),
			"6m": buildMonthlySeries(6),
			"1y": buildMonthlySeries(12),
		};

		const expenseBreakdown: ExpenseBreakdownItem[] = Array.from(
			expenseByCategory.entries(),
		).map(([key, item]) => ({
			key,
			category: item.name,
			amount: Math.round(item.amount * 100) / 100,
		}));

		return {
			stats,
			overviewWallets,
			budgetsAtRisk,
			recentTransactions,
			cashflowTrendByRange,
			expenseBreakdown,
			expensePeriodLabel: `${now.format("MMMM")} by category`,
		};
	}, [wallets, transactions, budgets, categories, rates, baseCurrency]);

	return {
		isLoading,
		...computed,
	};
};
