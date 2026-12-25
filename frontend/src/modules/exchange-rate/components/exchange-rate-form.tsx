import { IconCurrencyDollar } from "@tabler/icons-react";
import type React from "react";

import { Button } from "@/components/ui/button";

import { CURRENCY_OPTIONS } from "../constants";
import {
	type ExchangeRateFormInput,
	type ExchangeRateFormOutput,
	useExchangeRateForm,
} from "../hooks/use-exchange-rate-form";

export interface IExchangeRateFormProps {
	defaultValues?: Partial<ExchangeRateFormInput>;
	isEditing?: boolean;
	submitLabel?: string;
	onSubmit: (data: ExchangeRateFormOutput) => void | Promise<void>;
	onCancel?: () => void;
}

export const ExchangeRateForm: React.FC<IExchangeRateFormProps> = ({
	defaultValues,
	isEditing = false,
	submitLabel = "Save Rate",
	onSubmit,
	onCancel,
}) => {
	const form = useExchangeRateForm({
		defaultValues,
		onSubmit,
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

				<form.AppField name="baseCode">
					{(field) => (
						<field.ButtonGroupField
							label="Base Currency"
							options={CURRENCY_OPTIONS}
							disabled={isEditing}
						/>
					)}
				</form.AppField>

				<form.AppField name="quoteCode">
					{(field) => (
						<field.ButtonGroupField
							label="Quote Currency"
							options={CURRENCY_OPTIONS}
							disabled={isEditing}
						/>
					)}
				</form.AppField>

				<form.AppField name="rate">
					{(field) => (
						<field.NumberField
							label="Exchange Rate"
							icon={IconCurrencyDollar}
							step="any"
							min="0"
							placeholder="e.g. 4050"
							inputClassName="h-11 font-medium text-foreground text-lg focus:ring-1 focus:ring-primary"
						/>
					)}
				</form.AppField>

				<form.AppField name="effectiveDate">
					{(field) => <field.DateField label="Effective Date" />}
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
