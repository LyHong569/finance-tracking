import { IconPlus, IconTrash, IconX } from "@tabler/icons-react";
import type React from "react";
import { useState } from "react";

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogMedia,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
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
import type {
	TransactionFormInput,
	TransactionFormOutput,
} from "@/modules/transactions/hooks/use-transaction-form";
import type {
	CategoryOption,
	ITransactionItem,
	WalletOption,
} from "@/modules/transactions/interface";
import type { TCurrencyCode } from "@/types/interface";
import { formatCurrencyAmount } from "@/utils/format-currency-amount";

type TTransactionDrawerState =
	| { mode: "create" }
	| { mode: "edit"; transaction: ITransactionItem }
	| null;

export default function TransactionPage() {
	const [drawerState, setDrawerState] = useState<TTransactionDrawerState>(null);
	const [deletingTx, setDeletingTx] = useState<ITransactionItem | null>(null);

	const {
		transactions,
		isDeleting,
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
		handlePageSizeChange,
		resetFilters,
		createTransaction,
		updateTransaction,
		deleteTransaction,
	} = useTransaction();

	const handleSubmitTransaction = async (values: TransactionFormOutput) => {
		if (!drawerState) return;
		const ok =
			drawerState.mode === "edit"
				? await updateTransaction(drawerState.transaction.id, values)
				: await createTransaction(values);
		if (ok) setDrawerState(null);
	};

	const formDefaultValues: Partial<TransactionFormInput> | undefined =
		drawerState?.mode === "edit"
			? {
					type: drawerState.transaction.type,
					walletId: drawerState.transaction.walletId,
					categoryId: drawerState.transaction.categoryId,
					destinationWalletId: drawerState.transaction.destinationWalletId,
					amount: drawerState.transaction.amount,
					destinationAmount: drawerState.transaction.destinationAmount,
					note: drawerState.transaction.rawNote,
				}
			: undefined;

	return (
		<div className="space-y-6">
			<TransactionHeader
				title="Transactions"
				description="Keep track of your daily multi-account transactions and cash flow."
				drawerState={drawerState}
				onOpenCreate={() => setDrawerState({ mode: "create" })}
				onCloseDrawer={() => setDrawerState(null)}
				categories={categoryOptions}
				wallets={walletOptions}
				baseCurrency={baseCurrency}
				exchangeRates={exchangeRates}
				formDefaultValues={formDefaultValues}
				onSubmitTransaction={handleSubmitTransaction}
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
					onEdit={(tx) => {
						setDrawerState({ mode: "edit", transaction: tx });
					}}
					onDelete={(tx) => {
						setDeletingTx(tx);
					}}
				/>

				<TransactionPagination
					totalItems={totalItems}
					currentPage={currentPage}
					totalPages={totalPages}
					itemsPerPage={itemsPerPage}
					onPageChange={setCurrentPage}
					onPageSizeChange={handlePageSizeChange}
				/>
			</div>

			<AlertDialog
				open={Boolean(deletingTx)}
				onOpenChange={(open) => {
					if (!open && !isDeleting) setDeletingTx(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogMedia className="bg-destructive/10 text-destructive">
							<IconTrash className="size-5" />
						</AlertDialogMedia>
						<AlertDialogTitle>Delete transaction?</AlertDialogTitle>
						<AlertDialogDescription>
							{deletingTx && (
								<>
									This will permanently delete{" "}
									<span className="font-medium text-foreground">
										{deletingTx.no}
									</span>{" "}
									(
									{formatCurrencyAmount(deletingTx.amount, deletingTx.currency)}{" "}
									· {deletingTx.category}) and update your wallet balance.
								</>
							)}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
						<AlertDialogAction
							variant="destructive"
							disabled={isDeleting}
							onClick={async () => {
								if (!deletingTx) return;
								await deleteTransaction(deletingTx);
								setDeletingTx(null);
							}}
						>
							{isDeleting ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}

interface TransactionHeaderProps {
	title: string;
	description?: string;
	drawerState: TTransactionDrawerState;
	onOpenCreate: () => void;
	onCloseDrawer: () => void;
	categories: CategoryOption[];
	wallets: WalletOption[];
	baseCurrency: TCurrencyCode;
	exchangeRates: IApiExchangeRate[];
	formDefaultValues?: Partial<TransactionFormInput>;
	onSubmitTransaction: (data: TransactionFormOutput) => void | Promise<void>;
}

const TransactionHeader: React.FC<TransactionHeaderProps> = ({
	title,
	description,
	drawerState,
	onOpenCreate,
	onCloseDrawer,
	categories,
	wallets,
	baseCurrency,
	exchangeRates,
	formDefaultValues,
	onSubmitTransaction,
}) => {
	const isMobile = useIsMobile();
	const swipeDirection = isMobile ? "down" : "right";
	const isEditing = drawerState?.mode === "edit";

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

			<Button
				type="button"
				size="lg"
				onClick={onOpenCreate}
				className="bg-primary text-white shadow-primary/20 shadow-sm hover:bg-primary/90"
			>
				<IconPlus stroke={2} className="mr-1.5 size-4" />
				<span>New Entry</span>
			</Button>

			<Drawer
				open={Boolean(drawerState)}
				onOpenChange={(open) => {
					if (!open) onCloseDrawer();
				}}
				showSwipeHandle={isMobile}
				swipeDirection={swipeDirection}
			>
				<DrawerContent className="overflow-hidden">
					<DrawerHeader>
						<div>
							<DrawerTitle>
								{isEditing ? "Edit Transaction" : "New Transaction"}
							</DrawerTitle>
							<DrawerDescription>
								{isEditing
									? `Update details for ${drawerState.transaction.no}.`
									: "Record an income, expense, or transfer across your accounts."}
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
						key={isEditing ? drawerState.transaction.id : "create"}
						categories={categories}
						wallets={wallets}
						baseCurrency={baseCurrency}
						exchangeRates={exchangeRates}
						defaultValues={formDefaultValues}
						isEditing={isEditing}
						submitLabel={isEditing ? "Update Transaction" : "Save Transaction"}
						onSubmit={onSubmitTransaction}
						onCancel={onCloseDrawer}
					/>
				</DrawerContent>
			</Drawer>
		</div>
	);
};
