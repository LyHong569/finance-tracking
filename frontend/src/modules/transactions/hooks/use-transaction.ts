import dayjs from "dayjs";
import { useCallback, useMemo, useState } from "react";

import {
	CATEGORY_OPTIONS,
	TRANSACTIONS_DATA,
	WALLET_OPTIONS,
} from "../constants";
import type { ITransactionTypeFilter, Transaction } from "../interface";
import type { TransactionFormOutput } from "./use-transaction-form";

const DEFAULT_ITEMS_PER_PAGE = 5;

const buildTransactionFromForm = (
	values: TransactionFormOutput,
): Omit<Transaction, "id"> => {
	const selectedCategory =
		CATEGORY_OPTIONS.find((c) => c.id === values.categoryId) ??
		CATEGORY_OPTIONS[0];
	const selectedWallet =
		WALLET_OPTIONS.find((w) => w.id === values.walletId) ?? WALLET_OPTIONS[0];

	const parsedDate = dayjs(values.date);
	const formattedDate = parsedDate.isValid()
		? parsedDate.format("MMM DD, YYYY")
		: values.date;

	return {
		category: selectedCategory.name,
		categoryId: selectedCategory.id,
		icon: selectedCategory.icon,
		wallet: selectedWallet.name,
		walletId: selectedWallet.id,
		walletType: selectedWallet.type,
		date: formattedDate,
		amount: values.amount,
		type: values.type,
		note: values.note || `${selectedCategory.name} transaction`,
	};
};

interface Props {
	initialData?: Transaction[];
	itemsPerPage?: number;
}

export const useTransaction = (options: Props = {}) => {
	const {
		initialData = TRANSACTIONS_DATA,
		itemsPerPage = DEFAULT_ITEMS_PER_PAGE,
	} = options;

	const [transactions, setTransactions] = useState<Transaction[]>(initialData);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
	const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
	const [selectedType, setSelectedType] =
		useState<ITransactionTypeFilter>("all");
	const [currentPage, setCurrentPage] = useState(1);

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

	const handleCategoryChange = useCallback((category: string | null) => {
		setSelectedCategory(category === "ALL" ? null : category);
		setCurrentPage(1);
	}, []);

	const handleWalletChange = useCallback((wallet: string | null) => {
		setSelectedWallet(wallet === "ALL" ? null : wallet);
		setCurrentPage(1);
	}, []);

	const handleTypeChange = useCallback((type: ITransactionTypeFilter) => {
		setSelectedType(type);
		setCurrentPage(1);
	}, []);

	const createTransaction = useCallback((values: TransactionFormOutput) => {
		const created: Transaction = {
			id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
			...buildTransactionFromForm(values),
		};
		setTransactions((prev) => [created, ...prev]);
	}, []);

	const updateTransaction = useCallback(
		(id: string, values: TransactionFormOutput) => {
			const updated = buildTransactionFromForm(values);
			setTransactions((prev) =>
				prev.map((tx) => (tx.id === id ? { id, ...updated } : tx)),
			);
		},
		[],
	);

	const categories = useMemo(() => {
		const unique = Array.from(new Set(transactions.map((t) => t.category)));
		return ["ALL", ...unique];
	}, [transactions]);

	const wallets = useMemo(() => {
		const unique = Array.from(new Set(transactions.map((t) => t.wallet)));
		return ["ALL", ...unique];
	}, [transactions]);

	const filteredTransactions = useMemo(() => {
		const lowerQuery = searchQuery.toLowerCase();
		return transactions.filter((item) => {
			const matchesSearch =
				item.note.toLowerCase().includes(lowerQuery) ||
				item.category.toLowerCase().includes(lowerQuery) ||
				item.id.toLowerCase().includes(lowerQuery);

			const matchesCategory =
				!selectedCategory ||
				selectedCategory === "ALL" ||
				item.category === selectedCategory;

			const matchesWallet =
				!selectedWallet ||
				selectedWallet === "ALL" ||
				item.wallet === selectedWallet;

			const matchesType = selectedType === "all" || item.type === selectedType;

			return matchesSearch && matchesCategory && matchesWallet && matchesType;
		});
	}, [
		transactions,
		searchQuery,
		selectedCategory,
		selectedWallet,
		selectedType,
	]);

	const totalIncome = useMemo(
		() =>
			filteredTransactions
				.filter((t) => t.type === "income")
				.reduce((acc, t) => acc + t.amount, 0),
		[filteredTransactions],
	);

	const totalExpense = useMemo(
		() =>
			filteredTransactions
				.filter((t) => t.type === "expense")
				.reduce((acc, t) => acc + t.amount, 0),
		[filteredTransactions],
	);

	const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage) || 1;

	const paginatedData = useMemo(() => {
		const start = (currentPage - 1) * itemsPerPage;
		return filteredTransactions.slice(start, start + itemsPerPage);
	}, [filteredTransactions, currentPage, itemsPerPage]);

	const hasActiveFilters =
		searchQuery !== "" ||
		selectedCategory !== null ||
		selectedWallet !== null ||
		selectedType !== "all";

	return {
		transactions,
		searchQuery,
		selectedCategory,
		selectedWallet,
		selectedType,
		currentPage,
		itemsPerPage,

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
		updateTransaction,

		categories,
		wallets,
		filteredTransactions,
		paginatedData,
		totalIncome,
		totalExpense,
		netCashFlow: totalIncome - totalExpense,
		totalPages,
		hasActiveFilters,
	};
};
