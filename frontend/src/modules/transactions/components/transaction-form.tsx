import { IconNotes, IconWallet } from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";

import { FormField } from "@/components/molecules/form/form-field";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import type { IApiExchangeRate } from "@/modules/exchange-rate/interface";
import {
	type TransactionFormInput,
	type TransactionFormOutput,
	useTransactionForm,
} from "@/modules/transactions/hooks/use-transaction-form";
import type {
	CategoryOption,
	WalletOption,
} from "@/modules/transactions/interface";
import type { TCurrencyCode } from "@/types/interface";
import { resolveLatestRate } from "@/utils/exchange-rate";
import { formatCurrencyAmount } from "@/utils/format-currency-amount";

const TRANSACTION_FORM_TYPE_OPTIONS = [
	{ value: "expense", label: "Expense" },
	{ value: "income", label: "Income" },
	{ value: "transfer", label: "Transfer" },
] as const;

interface Props {
	categories: CategoryOption[];
	wallets: WalletOption[];
	baseCurrency?: TCurrencyCode;
	exchangeRates?: IApiExchangeRate[];
	defaultValues?: Partial<TransactionFormInput>;
	isEditing?: boolean;
	submitLabel?: string;
	onSubmit: (data: TransactionFormOutput) => void | Promise<void>;
	onCancel?: () => void;
}

export const TransactionForm: React.FC<Props> = ({
	categories,
	wallets,
	baseCurrency = "USD",
	exchangeRates = [],
	defaultValues,
	isEditing = false,
	submitLabel = "Save Transaction",
	onSubmit,
	onCancel,
}) => {
	const [inputCurrencyOverride, setInputCurrencyOverride] =
		useState<TCurrencyCode | null>(null);
	const lockedCurrency = isEditing
		? wallets.find((w) => w.id === defaultValues?.walletId)?.currency
		: undefined;

	const form = useTransactionForm({
		defaultValues,
		onSubmit: async (values) => {
			const selectedWallet = wallets.find((w) => w.id === values.walletId);
			const walletCurrency = selectedWallet?.currency ?? baseCurrency;
			const activeCurrency = inputCurrencyOverride ?? walletCurrency;

			let finalAmount = values.amount;
			if (activeCurrency !== walletCurrency) {
				const rate = resolveLatestRate(
					activeCurrency,
					walletCurrency,
					exchangeRates,
				);
				if (rate === null) {
					toast.error(
						`No exchange rate found to convert ${activeCurrency} to ${walletCurrency}`,
					);
					return;
				}
				finalAmount = Math.round(values.amount * rate * 100) / 100;
			}

			let finalDestinationAmount = values.destinationAmount;
			if (values.type === "transfer") {
				const destWallet = wallets.find(
					(w) => w.id === values.destinationWalletId,
				);
				const isSameCurrency =
					Boolean(selectedWallet && destWallet) &&
					selectedWallet?.currency === destWallet?.currency;

				if (isSameCurrency) {
					finalDestinationAmount = finalAmount;
				} else if (
					finalDestinationAmount === null ||
					finalDestinationAmount <= 0
				) {
					toast.error("Please enter the amount received in destination wallet");
					return;
				}
			}

			await onSubmit({
				...values,
				amount: finalAmount,
				destinationAmount: finalDestinationAmount,
				note: values.note.trim(),
			});
		},
	});

	const syncDestinationAmount = (
		amountVal: number | null,
		fromWalletId: string,
		toWalletId: string | null,
		currencyOverride: TCurrencyCode | null,
	) => {
		const fromWallet = wallets.find((w) => w.id === fromWalletId);
		const destWallet = wallets.find((w) => w.id === toWalletId);
		if (!fromWallet || !destWallet) return;

		if (amountVal === null || amountVal <= 0) {
			form.setFieldValue("destinationAmount", null);
			return;
		}

		const activeCurrency = currencyOverride ?? fromWallet.currency;
		if (activeCurrency === destWallet.currency) {
			form.setFieldValue("destinationAmount", amountVal);
			return;
		}

		const rate = resolveLatestRate(
			activeCurrency,
			destWallet.currency,
			exchangeRates,
		);
		if (rate !== null) {
			const converted = Math.round(amountVal * rate * 100) / 100;
			form.setFieldValue("destinationAmount", converted);
		}
	};

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className="flex h-full flex-col justify-between"
		>
			<div className="space-y-5 overflow-y-auto p-4 sm:p-6">
				<form.Subscribe selector={(state) => [state.errors]}>
					{([errors]) => {
						if (!errors || errors.length === 0) return null;
						return (
							<div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-600 text-xs dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-400">
								Please correct the errors in the form before submitting.
							</div>
						);
					}}
				</form.Subscribe>

				<form.AppField name="type">
					{(field) => (
						<field.ButtonGroupField
							label="Transaction Type"
							options={TRANSACTION_FORM_TYPE_OPTIONS}
							disabled={isEditing}
						/>
					)}
				</form.AppField>

				<form.Subscribe selector={(state) => state.values.type}>
					{(selectedType) => (
						<form.Field name="walletId">
							{(field) => {
								const error = field.state.meta.errors[0];
								return (
									<FormField
										label={
											selectedType === "transfer"
												? "From Wallet"
												: "Payment Wallet / Account"
										}
										error={error}
									>
										<Select
											items={wallets.map((i) => ({
												label: `${i.name} (${i.currency})`,
												value: i.id,
											}))}
											value={field.state.value}
											onValueChange={(val) => {
												if (val) {
													const nextWalletId = String(val);
													field.handleChange(nextWalletId);
													setInputCurrencyOverride(null);
													if (selectedType === "transfer") {
														syncDestinationAmount(
															form.getFieldValue("amount"),
															nextWalletId,
															form.getFieldValue("destinationWalletId"),
															null,
														);
													}
												}
											}}
										>
											<SelectTrigger
												className={cn(
													"w-full bg-background text-sm",
													Boolean(error) && "border-destructive",
												)}
											>
												<SelectValue placeholder="Select Wallet" />
											</SelectTrigger>
											<SelectContent>
												{wallets.map((w) => (
													<SelectItem
														key={w.id}
														value={w.id}
														disabled={
															Boolean(lockedCurrency) &&
															w.currency !== lockedCurrency
														}
													>
														<div className="flex items-center gap-2">
															<IconWallet className="size-4 text-neutral" />
															<span>{w.name}</span>
															<span className="text-neutral text-xs">
																({w.currency})
															</span>
														</div>
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</FormField>
								);
							}}
						</form.Field>
					)}
				</form.Subscribe>

				<form.Subscribe
					selector={(state) =>
						[
							state.values.type,
							state.values.walletId,
							state.values.destinationWalletId,
						] as const
					}
				>
					{([selectedType, selectedWalletId, destinationWalletId]) => {
						const selectedWallet = wallets.find(
							(w) => w.id === selectedWalletId,
						);
						const walletCurrency = selectedWallet?.currency ?? baseCurrency;
						const activeCurrency = inputCurrencyOverride ?? walletCurrency;
						const isConvertingToWallet =
							Boolean(selectedWallet) && activeCurrency !== walletCurrency;
						const toWalletRate = isConvertingToWallet
							? resolveLatestRate(activeCurrency, walletCurrency, exchangeRates)
							: 1;
						const toBaseRate =
							activeCurrency !== baseCurrency
								? resolveLatestRate(activeCurrency, baseCurrency, exchangeRates)
								: 1;

						return (
							<form.AppField name="amount">
								{(field) => {
									const numericAmount = field.state.value ?? 0;
									const convertedWalletAmount =
										isConvertingToWallet &&
										toWalletRate !== null &&
										numericAmount > 0
											? Math.round(numericAmount * toWalletRate * 100) / 100
											: null;
									const baseEquivalentAmount =
										!isConvertingToWallet &&
										activeCurrency !== baseCurrency &&
										toBaseRate !== null &&
										numericAmount > 0
											? numericAmount * toBaseRate
											: null;

									const helperText =
										isConvertingToWallet && selectedWallet ? (
											toWalletRate === null ? (
												<p className="pt-0.5 text-destructive text-xs">
													No exchange rate configured for {activeCurrency} →{" "}
													{walletCurrency}.
												</p>
											) : convertedWalletAmount !== null ? (
												<p className="pt-0.5 text-neutral text-xs tabular-nums">
													Will record{" "}
													<span className="font-medium text-foreground">
														{formatCurrencyAmount(
															convertedWalletAmount,
															walletCurrency,
														)}
													</span>{" "}
													in {selectedWallet.name}
												</p>
											) : (
												<p className="pt-0.5 text-neutral text-xs">
													Auto-converts to {walletCurrency} for{" "}
													{selectedWallet.name}
												</p>
											)
										) : baseEquivalentAmount !== null ? (
											<p className="pt-0.5 text-neutral text-xs tabular-nums">
												≈{" "}
												{formatCurrencyAmount(
													baseEquivalentAmount,
													baseCurrency,
												)}
											</p>
										) : null;

									return (
										<field.NumberCurrencyField
											label={
												selectedType === "transfer" ? "Amount Sent" : "Amount"
											}
											currencyCode={activeCurrency}
											currencyOptionDisabled={isEditing}
											onCurrencyChange={(code) => {
												const nextOverride =
													code === walletCurrency ? null : code;
												setInputCurrencyOverride(nextOverride);
												if (selectedType === "transfer") {
													syncDestinationAmount(
														field.state.value,
														selectedWalletId,
														destinationWalletId,
														nextOverride,
													);
												}
											}}
											onValueChange={(nextAmount) => {
												if (selectedType === "transfer") {
													syncDestinationAmount(
														nextAmount,
														selectedWalletId,
														destinationWalletId,
														inputCurrencyOverride,
													);
												}
											}}
											helperText={helperText}
										/>
									);
								}}
							</form.AppField>
						);
					}}
				</form.Subscribe>

				<form.Subscribe
					selector={(state) =>
						[
							state.values.type,
							state.values.destinationWalletId,
							state.values.walletId,
						] as const
					}
				>
					{([selectedType, destinationWalletId, walletId]) => {
						if (selectedType === "transfer") {
							const destWallet = wallets.find(
								(w) => w.id === destinationWalletId,
							);
							const fromWallet = wallets.find((w) => w.id === walletId);
							const destCurrency = destWallet?.currency ?? baseCurrency;
							const isSameCurrency =
								Boolean(fromWallet && destWallet) &&
								fromWallet?.currency === destWallet?.currency;
							const crossRate =
								fromWallet && destWallet && !isSameCurrency
									? resolveLatestRate(
											fromWallet.currency,
											destWallet.currency,
											exchangeRates,
										)
									: null;

							return (
								<>
									<form.Field name="destinationWalletId">
										{(field) => {
											const error = field.state.meta.errors[0];
											return (
												<FormField label="To Wallet" error={error}>
													<Select
														items={wallets.map((w) => ({
															label: `${w.name} (${w.currency})`,
															value: w.id,
														}))}
														value={field.state.value ?? ""}
														onValueChange={(val) => {
															if (val) {
																const nextDestId = String(val);
																field.handleChange(nextDestId);
																syncDestinationAmount(
																	form.getFieldValue("amount"),
																	walletId,
																	nextDestId,
																	inputCurrencyOverride,
																);
															}
														}}
													>
														<SelectTrigger
															className={cn(
																"w-full bg-background text-sm",
																Boolean(error) && "border-destructive",
															)}
														>
															<SelectValue placeholder="Select Destination Wallet" />
														</SelectTrigger>
														<SelectContent>
															{wallets.map((w) => (
																<SelectItem key={w.id} value={w.id}>
																	<div className="flex items-center gap-2">
																		<IconWallet className="size-4 text-neutral" />
																		<span>{w.name}</span>
																		<span className="text-neutral text-xs">
																			({w.currency})
																		</span>
																	</div>
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</FormField>
											);
										}}
									</form.Field>

									{Boolean(fromWallet && destWallet) && !isSameCurrency && (
										<form.AppField name="destinationAmount">
											{(field) => (
												<field.NumberCurrencyField
													label="Amount Received"
													currencyCode={destCurrency}
													helperText={
														crossRate !== null && fromWallet && destWallet ? (
															<p className="pt-0.5 text-neutral text-xs tabular-nums">
																Auto-filled from latest rate (1{" "}
																{fromWallet.currency} ={" "}
																{formatCurrencyAmount(
																	crossRate,
																	destWallet.currency,
																)}
																) — editable
															</p>
														) : null
													}
												/>
											)}
										</form.AppField>
									)}
								</>
							);
						}

						const filteredCategories = categories.filter(
							(c) => c.defaultType === selectedType,
						);

						return (
							<form.Field name="categoryId">
								{(field) => {
									const error = field.state.meta.errors[0];
									return (
										<FormField label="Category" error={error}>
											<Select
												items={filteredCategories.map((i) => ({
													label: i.name,
													value: i.id,
												}))}
												value={field.state.value ?? ""}
												onValueChange={(val) => {
													if (val) field.handleChange(String(val));
												}}
											>
												<SelectTrigger
													className={cn(
														"w-full bg-background text-sm",
														Boolean(error) && "border-destructive",
													)}
												>
													<SelectValue placeholder="Select Category" />
												</SelectTrigger>
												<SelectContent className="max-h-60">
													{filteredCategories.map((cat) => {
														const CatIcon = cat.icon;
														return (
															<SelectItem key={cat.id} value={cat.id}>
																<div className="flex items-center gap-2">
																	<CatIcon className="size-4 text-neutral" />
																	<span>{cat.name}</span>
																</div>
															</SelectItem>
														);
													})}
												</SelectContent>
											</Select>
										</FormField>
									);
								}}
							</form.Field>
						);
					}}
				</form.Subscribe>

				<form.AppField name="date">
					{(field) => (
						<field.DateField
							label="Date"
							placeholder="Select transaction date"
							disableFuture
						/>
					)}
				</form.AppField>

				<form.AppField name="note">
					{(field) => (
						<field.TextField
							label="Description / Note"
							icon={IconNotes}
							placeholder="e.g. Grocery shopping at Whole Foods"
						/>
					)}
				</form.AppField>
			</div>

			<div className="flex items-center justify-end gap-2 border-border border-t bg-neutral-50/50 p-4 dark:bg-neutral-900/50">
				{onCancel && (
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={onCancel}
						className="h-9 px-4 text-xs"
					>
						Cancel
					</Button>
				)}
				<form.AppForm>
					<form.SubmitButton label={submitLabel} />
				</form.AppForm>
			</div>
		</form>
	);
};
