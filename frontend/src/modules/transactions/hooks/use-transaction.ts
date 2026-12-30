import { IconArrowsLeftRight, IconWallet } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { CATEGORY_ICON_MAP } from "@/modules/category/constants";
import type {
	IApiCategory,
	TCategoryIconKey,
} from "@/modules/category/interface";
import { WALLET_TYPE_CONFIG } from "@/modules/wallet/constants";
import type { IApiWallet } from "@/modules/wallet/interface";
import { getErrorMessage } from "@/utils/errors";

import type {
	CategoryOption,
	IApiTransaction,
	ITransactionTypeFilter,
	Transaction,
	WalletOption,
} from "../interface";
import type { TransactionFormOutput } from "./use-transaction-form";

const DEFAULT_ITEMS_PER_PAGE = 10;

const resolveCategoryIcon = (icon: string | null) => {
	if (icon && icon in CATEGORY_ICON_MAP) {
		return CATEGORY_ICON_MAP[icon as TCategoryIconKey].icon;
	}
	return IconWallet;
};

interface Props {
	itemsPerPage?: number;
}

export const useTransaction = (options: Props = {}) => {
	const { itemsPerPage = DEFAULT_ITEMS_PER_PAGE } = options;

	const [rawTransactions, setRawTransactions] = useState<IApiTransaction[]>([]);
	const [totalItems, setTotalItems] = useState(0);
	const [totalPages, setTotalPages] = useState(1);
	const [isLoading, setIsLoading] = useState(true);

	const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
	const [walletOptions, setWalletOptions] = useState<WalletOption[]>([]);

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
	const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
	const [selectedType, setSelectedType] =
		useState<ITransactionTypeFilter>("all");
	const [currentPage, setCurrentPage] = useState(1);

	const fetchTransactions = useCallback(
		async (signal?: AbortSignal) => {
			setIsLoading(true);
			try {
				const res = await api.getPaginated<IApiTransaction>(
					"/api/transactions",
					{
						page: currentPage,
						limit: itemsPerPage,
						type: selectedType === "all" ? undefined : selectedType,
						walletId: selectedWallet ?? undefined,
						categoryId: selectedCategory ?? undefined,
						search: searchQuery.trim() || undefined,
					},
					signal,
				);
				setRawTransactions(res.data);
				setTotalItems(res.meta.total);
				setTotalPages(Math.max(1, res.meta.totalPages));
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError")
					return;
				toast.error(getErrorMessage(error, "Failed to load transactions"));
			} finally {
				if (!signal?.aborted) setIsLoading(false);
			}
		},
		[
			currentPage,
			itemsPerPage,
			selectedType,
			selectedWallet,
			selectedCategory,
			searchQuery,
		],
	);

	// Load reference wallets & categories once for form options and display enrichment.
	useEffect(() => {
		const controller = new AbortController();
		Promise.all([
			api.get<IApiCategory[]>(
				"/api/categories",
				{ includeArchived: true },
				controller.signal,
			),
			api.get<IApiWallet[]>(
				"/api/wallets",
				{ includeArchived: true },
				controller.signal,
			),
		])
			.then(([cats, wals]) => {
				setCategoryOptions(
					cats
						.filter((c) => !c.isArchived)
						.map((c) => ({
							id: c.id,
							name: c.name,
							icon: resolveCategoryIcon(c.icon),
							defaultType: c.type,
						})),
				);
				setWalletOptions(
					wals
						.filter((w) => !w.isArchived)
						.map((w) => ({
							id: w.id,
							name: w.name,
							type: WALLET_TYPE_CONFIG[w.type].label,
							currency: w.currency,
						})),
				);
			})
			.catch((error) => {
				if (error instanceof DOMException && error.name === "AbortError")
					return;
				toast.error(
					getErrorMessage(error, "Failed to load wallets/categories"),
				);
			});
		return () => controller.abort();
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		void fetchTransactions(controller.signal);
		return () => controller.abort();
	}, [fetchTransactions]);

	const categoryMap = useMemo(
		() => new Map(categoryOptions.map((c) => [c.id, c])),
		[categoryOptions],
	);
	const walletMap = useMemo(
		() => new Map(walletOptions.map((w) => [w.id, w])),
		[walletOptions],
	);

	const transactions = useMemo<Transaction[]>(() => {
		return rawTransactions.map((tx) => {
			const category = tx.categoryId ? categoryMap.get(tx.categoryId) : null;
			const wallet = walletMap.get(tx.walletId);
			const destinationWallet = tx.destinationWalletId
				? walletMap.get(tx.destinationWalletId)
				: null;

			const isTransfer = tx.type === "transfer";
			return {
				id: tx.id,
				no: tx.no,
				category: isTransfer ? "Transfer" : (category?.name ?? "Uncategorized"),
				categoryId: tx.categoryId,
				icon: isTransfer ? IconArrowsLeftRight : (category?.icon ?? IconWallet),
				wallet: wallet?.name ?? "Unknown Wallet",
				walletId: tx.walletId,
				destinationWallet: destinationWallet?.name,
				walletType: destinationWallet
					? `→ ${destinationWallet.name}`
					: (wallet?.type ?? tx.currency),
				date: dayjs(tx.createdAt).format("MMM DD, YYYY"),
				amount: Number(tx.amount),
				baseAmount: Number(tx.baseAmount),
				currency: tx.currency,
				type: tx.type,
				note: tx.note || (isTransfer ? "Wallet transfer" : "—"),
			};
		});
	}, [rawTransactions, categoryMap, walletMap]);

	const resetFilters = useCallback(() => {
		setSearchQuery("");
		setSelectedCategory(null);
		setSelectedWallet(null);
		setSelectedType("all");
		setCurrentPage(1);
	}, []);

	const handleSearchChange = useCallback((query: string) => {
		setSearchQuery(query);
		setCurrentPage(1);
	}, []);

	const handleCategoryChange = useCallback((categoryId: string | null) => {
		setSelectedCategory(categoryId === "all" ? null : categoryId);
		setCurrentPage(1);
	}, []);

	const handleWalletChange = useCallback((walletId: string | null) => {
		setSelectedWallet(walletId === "all" ? null : walletId);
		setCurrentPage(1);
	}, []);

	const handleTypeChange = useCallback((type: ITransactionTypeFilter) => {
		setSelectedType(type);
		setCurrentPage(1);
	}, []);

	const createTransaction = useCallback(
		async (values: TransactionFormOutput) => {
			const wallet = walletMap.get(values.walletId);
			if (!wallet) {
				toast.error("Please select a valid wallet");
				return false;
			}

			try {
				const payload =
					values.type === "transfer"
						? {
								type: "transfer" as const,
								walletId: values.walletId,
								destinationWalletId: values.destinationWalletId,
								amount: String(values.amount),
								destinationAmount: String(values.destinationAmount),
								currency: wallet.currency,
								...(values.note ? { note: values.note } : {}),
							}
						: {
								type: values.type,
								walletId: values.walletId,
								categoryId: values.categoryId,
								amount: String(values.amount),
								currency: wallet.currency,
								...(values.note ? { note: values.note } : {}),
							};

				await api.post<IApiTransaction>("/api/transactions", payload);
				toast.success("Transaction recorded");
				if (currentPage === 1) {
					void fetchTransactions();
				} else {
					setCurrentPage(1);
				}
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to create transaction"));
				return false;
			}
		},
		[walletMap, currentPage, fetchTransactions],
	);

	const deleteTransaction = useCallback(
		async (tx: Transaction) => {
			try {
				await api.delete(`/api/transactions/${tx.id}`);
				toast.success(`Transaction ${tx.no} deleted`);
				void fetchTransactions();
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to delete transaction"));
			}
		},
		[fetchTransactions],
	);

	const totalIncome = useMemo(
		() =>
			transactions
				.filter((t) => t.type === "income")
				.reduce((acc, t) => acc + t.baseAmount, 0),
		[transactions],
	);

	const totalExpense = useMemo(
		() =>
			transactions
				.filter((t) => t.type === "expense")
				.reduce((acc, t) => acc + t.baseAmount, 0),
		[transactions],
	);

	const hasActiveFilters =
		searchQuery !== "" ||
		selectedCategory !== null ||
		selectedWallet !== null ||
		selectedType !== "all";

	return {
		transactions,
		isLoading,
		categoryOptions,
		walletOptions,
		searchQuery,
		selectedCategory,
		selectedWallet,
		selectedType,
		currentPage,
		itemsPerPage,
		totalItems,

		setSearchQuery,
		setSelectedCategory,
		setSelectedWallet,
		setSelectedType,
		setCurrentPage,
		handleSearchChange,
		handleCategoryChange,
		handleWalletChange,
		handleTypeChange,
		resetFilters,
		createTransaction,
		deleteTransaction,

		totalIncome,
		totalExpense,
		netCashFlow: totalIncome - totalExpense,
		totalPages,
		hasActiveFilters,
	};
};
