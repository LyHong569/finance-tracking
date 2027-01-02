import { IconArrowsLeftRight, IconWallet } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { CATEGORY_ICON_MAP } from "@/modules/category/constants";
import { useGetCategoryList } from "@/modules/category/hooks/use-get-category-list";
import type { TCategoryIconKey } from "@/modules/category/interface";
import { useGetExchangeRateList } from "@/modules/exchange-rate/hooks/use-get-exchange-rate-list";
import { useGetUserSettings } from "@/modules/profile/hooks/use-get-user-settings";
import { WALLET_TYPE_CONFIG } from "@/modules/wallet/constants";
import { useGetWalletList } from "@/modules/wallet/hooks/use-get-wallet-list";
import type { TCurrencyCode } from "@/types/interface";
import { getErrorMessage } from "@/utils/errors";

import type {
	CategoryOption,
	ITransactionItem,
	ITransactionTypeFilter,
	WalletOption,
} from "../interface";
import { useDeleteTransaction } from "./use-delete-transaction";
import { useGetTransactionList } from "./use-get-transaction-list";
import {
	type CreateTransactionPayload,
	type UpdateTransactionPayload,
	useSaveTransaction,
} from "./use-save-transaction";
import type { TransactionFormOutput } from "./use-transaction-form";

const DEFAULT_ITEMS_PER_PAGE = 50;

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
	const [itemsPerPage, setItemsPerPage] = useState(
		options.itemsPerPage ?? DEFAULT_ITEMS_PER_PAGE,
	);

	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
	const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
	const [selectedType, setSelectedType] =
		useState<ITransactionTypeFilter>("all");
	const [currentPage, setCurrentPage] = useState(1);

	const queryParams = useMemo(
		() => ({
			page: currentPage,
			limit: itemsPerPage,
			type: selectedType === "all" ? undefined : selectedType,
			walletId: selectedWallet ?? undefined,
			categoryId: selectedCategory ?? undefined,
			search: searchQuery.trim() || undefined,
		}),
		[
			currentPage,
			itemsPerPage,
			selectedType,
			selectedWallet,
			selectedCategory,
			searchQuery,
		],
	);

	const transactionListQuery = useGetTransactionList(queryParams);
	const categoriesQuery = useGetCategoryList({ includeArchived: true });
	const walletsQuery = useGetWalletList({ includeArchived: true });
	const exchangeRatesQuery = useGetExchangeRateList({ limit: 100 });
	const userSettingsQuery = useGetUserSettings();

	const saveTransactionMutation = useSaveTransaction();
	const deleteTransactionMutation = useDeleteTransaction();

	useEffect(() => {
		if (transactionListQuery.error) {
			toast.error(
				getErrorMessage(
					transactionListQuery.error,
					"Failed to load transactions",
				),
			);
		}
	}, [transactionListQuery.error]);

	const allCategories = categoriesQuery.data ?? [];
	const allWallets = walletsQuery.data ?? [];
	const exchangeRates = exchangeRatesQuery.data?.data ?? [];
	const baseCurrency: TCurrencyCode =
		userSettingsQuery.data?.baseCurrency ?? "USD";

	const categoryOptions = useMemo<CategoryOption[]>(
		() =>
			allCategories
				.filter((c) => !c.isArchived)
				.map((c) => ({
					id: c.id,
					name: c.name,
					icon: resolveCategoryIcon(c.icon),
					defaultType: c.type,
				})),
		[allCategories],
	);

	const walletOptions = useMemo<WalletOption[]>(
		() =>
			allWallets
				.filter((w) => !w.isArchived)
				.map((w) => ({
					id: w.id,
					name: w.name,
					type: WALLET_TYPE_CONFIG[w.type].label,
					currency: w.currency,
				})),
		[allWallets],
	);

	const categoryMap = useMemo(
		() =>
			new Map(
				allCategories.map((c) => [
					c.id,
					{
						id: c.id,
						name: c.name,
						icon: resolveCategoryIcon(c.icon),
						defaultType: c.type,
					},
				]),
			),
		[allCategories],
	);

	const walletMap = useMemo(
		() =>
			new Map(
				allWallets.map((w) => [
					w.id,
					{
						id: w.id,
						name: w.name,
						type: WALLET_TYPE_CONFIG[w.type].label,
						currency: w.currency,
					},
				]),
			),
		[allWallets],
	);

	const rawTransactions = transactionListQuery.data?.data ?? [];
	const totalItems = transactionListQuery.data?.meta.total ?? 0;
	const totalPages = Math.max(
		1,
		transactionListQuery.data?.meta.totalPages ?? 1,
	);

	const transactions = useMemo<ITransactionItem[]>(() => {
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
				destinationWalletId: tx.destinationWalletId,
				walletType: destinationWallet
					? `→ ${destinationWallet.name}`
					: (wallet?.type ?? tx.currency),
				date: dayjs(tx.date).format("MMM DD, YYYY"),
				rawDate: dayjs(tx.date).format("YYYY-MM-DD"),
				amount: Number(tx.amount),
				destinationAmount:
					tx.destinationAmount !== null ? Number(tx.destinationAmount) : null,
				baseAmount: Number(tx.baseAmount),
				currency: tx.currency,
				type: tx.type,
				note: tx.note || (isTransfer ? "Wallet transfer" : "—"),
				rawNote: tx.note ?? "",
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

	const handlePageSizeChange = useCallback((size: number) => {
		setItemsPerPage(size);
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
				const date = `${values.date}T12:00:00.000Z`;
				const body: CreateTransactionPayload =
					values.type === "transfer"
						? {
								type: "transfer",
								walletId: values.walletId,
								destinationWalletId: values.destinationWalletId,
								amount: String(values.amount),
								destinationAmount: String(values.destinationAmount),
								currency: wallet.currency,
								date,
								...(values.note ? { note: values.note } : {}),
							}
						: {
								type: values.type,
								walletId: values.walletId,
								categoryId: values.categoryId,
								amount: String(values.amount),
								currency: wallet.currency,
								date,
								...(values.note ? { note: values.note } : {}),
							};

				await saveTransactionMutation.mutateAsync({ body });
				toast.success("Transaction recorded");
				setCurrentPage(1);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to create transaction"));
				return false;
			}
		},
		[walletMap, saveTransactionMutation],
	);

	const updateTransaction = useCallback(
		async (id: string, values: TransactionFormOutput) => {
			try {
				const date = `${values.date}T12:00:00.000Z`;
				const body: UpdateTransactionPayload =
					values.type === "transfer"
						? {
								walletId: values.walletId,
								...(values.destinationWalletId
									? { destinationWalletId: values.destinationWalletId }
									: {}),
								amount: String(values.amount),
								...(values.destinationAmount !== null
									? { destinationAmount: String(values.destinationAmount) }
									: {}),
								date,
								note: values.note,
							}
						: {
								walletId: values.walletId,
								...(values.categoryId ? { categoryId: values.categoryId } : {}),
								amount: String(values.amount),
								date,
								note: values.note,
							};

				await saveTransactionMutation.mutateAsync({ id, body });
				toast.success("Transaction updated");
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update transaction"));
				return false;
			}
		},
		[saveTransactionMutation],
	);

	const deleteTransaction = useCallback(
		async (tx: ITransactionItem) => {
			try {
				await deleteTransactionMutation.mutateAsync(tx.id);
				toast.success(`Transaction ${tx.no} deleted`);
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to delete transaction"));
			}
		},
		[deleteTransactionMutation],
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
		isLoading: transactionListQuery.isLoading,
		isFetching: transactionListQuery.isFetching,
		isSaving: saveTransactionMutation.isPending,
		isDeleting: deleteTransactionMutation.isPending,
		categoryOptions,
		walletOptions,
		exchangeRates,
		baseCurrency,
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
		handlePageSizeChange,
		resetFilters,
		createTransaction,
		updateTransaction,
		deleteTransaction,

		totalIncome,
		totalExpense,
		netCashFlow: totalIncome - totalExpense,
		totalPages,
		hasActiveFilters,
	};
};
