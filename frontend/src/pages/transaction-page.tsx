import { IconPlus, IconX } from "@tabler/icons-react";
import type React from "react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import type { IApiExchangeRate } from "@/modules/exchange-rate/interface";
import { TransactionFilterSection } from "@/modules/transactions/components/transaction-filter-section";
import { TransactionForm } from "@/modules/transactions/components/transaction-form";
import { TransactionStats } from "@/modules/transactions/components/transaction-stats";
import {
	TransactionPagination,
	TransactionTable,
} from "@/modules/transactions/components/transaction-table";
import { useTransaction } from "@/modules/transactions/hooks/use-transaction";
import type { TransactionFormOutput } from "@/modules/transactions/hooks/use-transaction-form";
import type {
	CategoryOption,
	WalletOption,
} from "@/modules/transactions/interface";
import type { TCurrencyCode } from "@/types/interface";

export default function TransactionPage() {
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);

	const {
		transactions,
		categoryOptions,
		walletOptions,
		exchangeRates,
		baseCurrency,
		totalItems,
		hasActiveFilters,
		totalExpense,
		totalIncome,
		netCashFlow,
		totalPages,
		currentPage,
		itemsPerPage,
		searchQuery,
		selectedCategory,
		selectedWallet,
		selectedType,
		setCurrentPage,
		handleSearchChange,
		handleCategoryChange,
		handleWalletChange,
		handleTypeChange,
		resetFilters,
		createTransaction,
		deleteTransaction,
	} = useTransaction();

	return (
		<div className="space-y-6">
			<TransactionHeader
				title="Transactions"
				description="Keep track of your daily multi-account transactions and cash flow."
				isDrawerOpen={isDrawerOpen}
				onDrawerOpenChange={setIsDrawerOpen}
				categories={categoryOptions}
				wallets={walletOptions}
				baseCurrency={baseCurrency}
				exchangeRates={exchangeRates}
				onCreateTransaction={async (values: TransactionFormOutput) => {
					const ok = await createTransaction(values);
					if (ok) setIsDrawerOpen(false);
				}}
			/>

			<TransactionStats
				netCashFlow={netCashFlow}
				totalIncome={totalIncome}
				totalExpense={totalExpense}
				baseCurrency={baseCurrency}
			/>

			<TransactionFilterSection
				searchQuery={searchQuery}
				onSearchChange={handleSearchChange}
				categories={categoryOptions}
				selectedCategory={selectedCategory}
				onCategoryChange={handleCategoryChange}
				wallets={walletOptions}
				selectedWallet={selectedWallet}
				onWalletChange={handleWalletChange}
				selectedType={selectedType}
				onTypeChange={handleTypeChange}
				hasActiveFilters={hasActiveFilters}
				onReset={resetFilters}
			/>

			<div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
				<TransactionTable
					transactions={transactions}
					baseCurrency={baseCurrency}
					hasActiveFilters={hasActiveFilters}
					onReset={resetFilters}
					onDelete={(tx) => {
						void deleteTransaction(tx);
					}}
				/>

				<TransactionPagination
					totalItems={totalItems}
					currentPage={currentPage}
					totalPages={totalPages}
					itemsPerPage={itemsPerPage}
					onPageChange={setCurrentPage}
				/>
			</div>
		</div>
	);
}

interface TransactionHeaderProps {
	title: string;
	description?: string;
	isDrawerOpen: boolean;
	onDrawerOpenChange: (open: boolean) => void;
	categories: CategoryOption[];
	wallets: WalletOption[];
	baseCurrency: TCurrencyCode;
	exchangeRates: IApiExchangeRate[];
	onCreateTransaction: (data: TransactionFormOutput) => void | Promise<void>;
}

const TransactionHeader: React.FC<TransactionHeaderProps> = ({
	title,
	description,
	isDrawerOpen,
	onDrawerOpenChange,
	categories,
	wallets,
	baseCurrency,
	exchangeRates,
	onCreateTransaction,
}) => {
	const isMobile = useIsMobile();
	const swipeDirection = isMobile ? "down" : "right";

	return (
		<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 className="font-bold text-2xl text-foreground tracking-tight">
					{title}
				</h2>
				{description && (
					<p className="mt-0.5 text-neutral text-sm">{description}</p>
				)}
			</div>

			<Drawer
				open={isDrawerOpen}
				onOpenChange={onDrawerOpenChange}
				showSwipeHandle={isMobile}
				swipeDirection={swipeDirection}
			>
				<DrawerTrigger
					render={
						<Button
							className="bg-primary text-white shadow-primary/20 shadow-sm hover:bg-primary/90"
							size="lg"
						/>
					}
				>
					<IconPlus stroke={2} className="mr-1.5 size-4" />
					<span>New Entry</span>
				</DrawerTrigger>

				<DrawerContent className="overflow-hidden">
					<DrawerHeader>
						<div>
							<DrawerTitle>New Transaction</DrawerTitle>
							<DrawerDescription>
								Record an income, expense, or transfer across your accounts.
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

					<TransactionForm
						categories={categories}
						wallets={wallets}
						baseCurrency={baseCurrency}
						exchangeRates={exchangeRates}
						onSubmit={onCreateTransaction}
						onCancel={() => onDrawerOpenChange(false)}
					/>
				</DrawerContent>
			</Drawer>
		</div>
	);
};
