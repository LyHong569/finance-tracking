import { IconCurrencyDollar, IconNotes, IconWallet } from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";

import { FormField } from "@/components/molecules/form/form-field";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	CATEGORY_OPTIONS,
	WALLET_OPTIONS,
} from "@/modules/transactions/constants";
import {
	type TransactionFormInput,
	type TransactionFormOutput,
	useTransactionForm,
} from "@/modules/transactions/hooks/use-transaction-form";

const TRANSACTION_FORM_TYPE_OPTIONS = [
	{ value: "expense", label: "Expense" },
	{ value: "income", label: "Income" },
	{ value: "transfer", label: "Transfer" },
] as const;

interface Props {
	defaultValues?: Partial<TransactionFormInput>;
	submitLabel?: string;
	onSubmit: (data: TransactionFormOutput) => void | Promise<void>;
	onCancel?: () => void;
}

export const TransactionForm: React.FC<Props> = ({
	defaultValues,
	submitLabel = "Save Transaction",
	onSubmit,
	onCancel,
}) => {
	const form = useTransactionForm({
		defaultValues,
		onSubmit: async (values) => {
			await onSubmit({
				...values,
				note: values.note.trim(),
			});
		},
	});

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
						/>
					)}
				</form.AppField>

				<form.AppField name="amount">
					{(field) => (
						<field.NumberField
							label="Amount"
							icon={IconCurrencyDollar}
							inputClassName="h-11 font-semibold text-foreground text-lg focus:ring-1 focus:ring-primary"
						/>
					)}
				</form.AppField>

				<form.Field name="categoryId">
					{(field) => {
						const error = field.state.meta.errors[0];
						return (
							<FormField label="Category" error={error}>
								<Select
									items={CATEGORY_OPTIONS.map((i) => ({
										label: i.name,
										value: i.id,
									}))}
									value={field.state.value}
									onValueChange={(val) => {
										if (val) field.handleChange(Number(val));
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
										{CATEGORY_OPTIONS.map((cat) => {
											const CatIcon = cat.icon;
											return (
												<SelectItem key={cat.id} value={String(cat.id)}>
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

				<form.Field name="walletId">
					{(field) => {
						const error = field.state.meta.errors[0];
						return (
							<FormField label="Payment Wallet / Account" error={error}>
								<Select
									items={WALLET_OPTIONS.map((i) => ({
										label: i.name,
										value: i.id,
									}))}
									value={field.state.value}
									onValueChange={(val) => {
										if (val) field.handleChange(Number(val));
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
										{WALLET_OPTIONS.map((w) => (
											<SelectItem key={w.id} value={String(w.id)}>
												<div className="flex items-center gap-2">
													<IconWallet className="size-4 text-neutral" />
													<span>{w.name}</span>
													<span className="text-neutral text-xs">
														({w.type})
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

				<form.AppField name="date">
					{(field) => <field.DateField label="Date" />}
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
