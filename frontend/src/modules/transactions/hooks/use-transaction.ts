import { useCallback, useMemo, useState } from "react";

import { TRANSACTIONS_DATA } from "@/configs/data";

import type { Transaction } from "../interface";

const DEFAULT_ITEMS_PER_PAGE = 5;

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
	const [selectedType, setSelectedType] = useState<TransactionType>("all");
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

	const handleTypeChange = useCallback((type: TransactionType) => {
		setSelectedType(type);
		setCurrentPage(1);
	}, []);

	const createTransaction = useCallback((newTx: Omit<Transaction, "id">) => {
		const created: Transaction = {
			id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
			...newTx,
		};
		setTransactions((prev) => [created, ...prev]);
	}, []);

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

		categories,
		wallets,
		filteredTransactions,
		paginatedData,
		totalIncome,
		totalExpense,
		totalPages,
		hasActiveFilters,
	};
};
