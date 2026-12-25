import { IconCurrencyDollar, IconPigMoney } from "@tabler/icons-react";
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
import type { ICategoryItem } from "@/modules/category/interface";

import { BUDGET_PERIOD_OPTIONS } from "../constants";
import {
	type BudgetFormInput,
	type BudgetFormOutput,
	useBudgetForm,
} from "../hooks/use-budget-form";

const ALL_CATEGORIES_VALUE = "__ALL__";

export interface IBudgetFormProps {
	defaultValues?: Partial<BudgetFormInput>;
	categories: ICategoryItem[];
	submitLabel?: string;
	onSubmit: (data: BudgetFormOutput) => void | Promise<void>;
	onCancel?: () => void;
}

export const BudgetForm: React.FC<IBudgetFormProps> = ({
	defaultValues,
	categories,
	submitLabel = "Save Budget",
	onSubmit,
	onCancel,
}) => {
	const form = useBudgetForm({
		defaultValues,
		onSubmit: async (values) => {
			await onSubmit({
				...values,
				name: values.name.trim(),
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
							label="Budget Name"
							icon={IconPigMoney}
							placeholder="e.g. Groceries & Markets"
						/>
					)}
				</form.AppField>

				<form.Field name="categoryId">
					{(field) => {
						const selectedCategory = categories.find(
							(cat) => cat.id === field.state.value,
						);
						return (
							<FormField
								label="Category (Optional)"
								error={field.state.meta.errors[0]}
							>
								<Select
									value={field.state.value ?? ALL_CATEGORIES_VALUE}
									onValueChange={(val) =>
										field.handleChange(
											!val || val === ALL_CATEGORIES_VALUE ? null : val,
										)
									}
								>
									<SelectTrigger className="w-full bg-background text-sm">
										<SelectValue placeholder="All Expense Categories">
											{selectedCategory
												? selectedCategory.name
												: "All Expense Categories"}
										</SelectValue>
									</SelectTrigger>
									<SelectContent>
										<SelectItem value={ALL_CATEGORIES_VALUE}>
											All Expense Categories
										</SelectItem>
										{categories.map((cat) => (
											<SelectItem key={cat.id} value={cat.id}>
												{cat.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</FormField>
						);
					}}
				</form.Field>

				<form.AppField name="amount">
					{(field) => (
						<field.NumberField
							label="Budget Limit (USD)"
							icon={IconCurrencyDollar}
							placeholder="0.00"
							inputClassName="h-11 font-semibold text-foreground text-lg focus:ring-1 focus:ring-primary"
						/>
					)}
				</form.AppField>

				<form.AppField name="period">
					{(field) => (
						<field.ButtonGroupField
							label="Period"
							options={BUDGET_PERIOD_OPTIONS}
						/>
					)}
				</form.AppField>

				<div className="space-y-2">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<form.AppField name="startDate">
							{(field) => <field.DateField label="Start Date" />}
						</form.AppField>

						<form.Subscribe selector={(state) => state.values.period}>
							{(period) => (
								<form.AppField name="endDate">
									{(field) => (
										<field.DateField
											label={
												period === "custom" ? "End Date" : "End Date (Optional)"
											}
										/>
									)}
								</form.AppField>
							)}
						</form.Subscribe>
					</div>

					<form.Subscribe selector={(state) => state.values.period}>
						{(period) =>
							period !== "custom" ? (
								<p className="text-neutral text-xs">
									Renews automatically every{" "}
									{period === "weekly"
										? "week"
										: period === "monthly"
											? "month"
											: "year"}
									. Leave End Date blank to keep it ongoing.
								</p>
							) : null
						}
					</form.Subscribe>
				</div>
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
