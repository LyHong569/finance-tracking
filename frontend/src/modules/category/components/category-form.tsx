import { IconTag } from "@tabler/icons-react";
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
import { CATEGORY_TYPE_FILTERS } from "@/configs/data";

import { CATEGORY_COLOR_OPTIONS, CATEGORY_ICON_OPTIONS } from "../constants";
import {
	type CategoryFormInput,
	type CategoryFormOutput,
	useCategoryForm,
} from "../hooks/use-category-form";
import type { ICategoryItem } from "../interface";

const NO_PARENT_VALUE = "__NONE__";

export interface ICategoryFormProps {
	defaultValues?: Partial<CategoryFormInput>;
	isEditing?: boolean;
	editingId?: string;
	parentCategories: ICategoryItem[];
	submitLabel?: string;
	onSubmit: (data: CategoryFormOutput) => void | Promise<void>;
	onCancel?: () => void;
}

export const CategoryForm: React.FC<ICategoryFormProps> = ({
	defaultValues,
	isEditing = false,
	editingId,
	parentCategories,
	submitLabel = "Save Category",
	onSubmit,
	onCancel,
}) => {
	const form = useCategoryForm({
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

				<form.Field name="type">
					{(field) => (
						<FormField label="Category Type" error={field.state.meta.errors[0]}>
							<div className="grid grid-cols-2 gap-2">
								{CATEGORY_TYPE_FILTERS.map(({ value, label }) => {
									const isSelected = field.state.value === value;
									return (
										<Button
											key={value}
											type="button"
											disabled={isEditing}
											variant={isSelected ? "default" : "outline"}
											onClick={() => {
												field.handleChange(value);
												form.setFieldValue("parentId", null);
											}}
											className={cn(
												"h-9 font-medium text-xs transition-colors",
												isSelected
													? "bg-secondary text-white hover:bg-secondary/90"
													: "bg-background text-neutral hover:text-foreground",
											)}
										>
											{label}
										</Button>
									);
								})}
							</div>
						</FormField>
					)}
				</form.Field>

				<form.AppField name="name">
					{(field) => (
						<field.TextField
							label="Category Name"
							icon={IconTag}
							placeholder="e.g. Groceries & Markets"
						/>
					)}
				</form.AppField>

				<form.Subscribe selector={(state) => state.values.type}>
					{(selectedType) => {
						const availableParents = parentCategories.filter(
							(cat) => cat.type === selectedType && cat.id !== editingId,
						);

						return (
							<form.Field name="parentId">
								{(field) => {
									const selectedParent = availableParents.find(
										(cat) => cat.id === field.state.value,
									);
									return (
										<FormField
											label="Parent Category"
											error={field.state.meta.errors[0]}
										>
											<Select
												value={field.state.value ?? NO_PARENT_VALUE}
												onValueChange={(val) =>
													field.handleChange(
														!val || val === NO_PARENT_VALUE ? null : val,
													)
												}
											>
												<SelectTrigger className="w-full bg-background text-sm">
													<SelectValue placeholder="None (Top-level category)">
														{selectedParent
															? selectedParent.name
															: "None (Top-level category)"}
													</SelectValue>
												</SelectTrigger>
												<SelectContent>
													<SelectItem value={NO_PARENT_VALUE}>
														None (Top-level category)
													</SelectItem>
													{availableParents.map((parent) => (
														<SelectItem key={parent.id} value={parent.id}>
															{parent.name}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										</FormField>
									);
								}}
							</form.Field>
						);
					}}
				</form.Subscribe>

				<form.Field name="icon">
					{(field) => (
						<FormField label="Icon" error={field.state.meta.errors[0]}>
							<div className="grid grid-cols-6 gap-2">
								{CATEGORY_ICON_OPTIONS.map(({ value, label, icon: Icon }) => {
									const isSelected = field.state.value === value;
									return (
										<button
											key={value}
											type="button"
											title={label}
											aria-label={label}
											aria-pressed={isSelected}
											onClick={() => field.handleChange(value)}
											className={cn(
												"flex h-10 items-center justify-center rounded-lg border transition-colors",
												isSelected
													? "border-primary bg-primary-container text-on-primary-container"
													: "border-border bg-background text-neutral hover:text-foreground",
											)}
										>
											<Icon className="size-4" />
										</button>
									);
								})}
							</div>
						</FormField>
					)}
				</form.Field>

				<form.Field name="color">
					{(field) => (
						<FormField label="Color" error={field.state.meta.errors[0]}>
							<div className="flex flex-wrap gap-2">
								{CATEGORY_COLOR_OPTIONS.map(
									({ value, label, dotClassName }) => {
										const isSelected = field.state.value === value;
										return (
											<button
												key={value}
												type="button"
												aria-pressed={isSelected}
												onClick={() => field.handleChange(value)}
												className={cn(
													"flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors",
													isSelected
														? "border-primary bg-accent font-medium text-accent-foreground"
														: "border-border bg-background text-neutral hover:text-foreground",
												)}
											>
												<span
													className={cn("size-3 rounded-full", dotClassName)}
												/>
												<span>{label}</span>
											</button>
										);
									},
								)}
							</div>
						</FormField>
					)}
				</form.Field>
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
