import {
	IconBuildingBank,
	IconCurrencyDollar,
	IconWallet,
} from "@tabler/icons-react";
import type React from "react";

import { Button } from "@/components/ui/button";

import { CURRENCY_OPTIONS, WALLET_TYPE_OPTIONS } from "../constants";
import {
	useWalletForm,
	type WalletFormInput,
	type WalletFormOutput,
} from "../hooks/use-wallet-form";

export interface IWalletFormProps {
	defaultValues?: Partial<WalletFormInput>;
	isEditing?: boolean;
	submitLabel?: string;
	onSubmit: (data: WalletFormOutput) => void | Promise<void>;
	onCancel?: () => void;
}

export const WalletForm: React.FC<IWalletFormProps> = ({
	defaultValues,
	isEditing = false,
	submitLabel = "Save Wallet",
	onSubmit,
	onCancel,
}) => {
	const form = useWalletForm({
		defaultValues,
		onSubmit: async (values) => {
			await onSubmit({
				...values,
				provider: values.provider || undefined,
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

				<form.AppField name="name">
					{(field) => (
						<field.TextField
							label="Wallet Name"
							icon={IconWallet}
							placeholder="e.g. ABA Checking USD"
						/>
					)}
				</form.AppField>

				<form.AppField name="type">
					{(field) => (
						<field.SelectField
							label="Wallet Type"
							placeholder="Select wallet type"
							options={WALLET_TYPE_OPTIONS}
						/>
					)}
				</form.AppField>

				<form.AppField name="provider">
					{(field) => (
						<field.TextField
							label="Provider"
							icon={IconBuildingBank}
							placeholder="e.g. ABA Bank, Wing (optional)"
						/>
					)}
				</form.AppField>

				<form.AppField name="currency">
					{(field) => (
						<field.ButtonGroupField
							label="Currency"
							options={CURRENCY_OPTIONS}
							disabled={isEditing}
						/>
					)}
				</form.AppField>

				<form.AppField name="openingBalance">
					{(field) => (
						<field.NumberField
							label="Opening Balance"
							icon={IconCurrencyDollar}
							min={undefined}
							inputClassName="h-11 font-semibold text-foreground text-lg focus:ring-1 focus:ring-primary"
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
