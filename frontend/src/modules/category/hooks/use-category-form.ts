import z from "zod";

import { CATEGORY_TYPES } from "@/configs/data";
import { useAppForm } from "@/lib/form";

import { CATEGORY_COLOR_MAP, CATEGORY_ICON_MAP } from "../constants";
import type { TCategoryColorKey, TCategoryIconKey } from "../interface";

const CATEGORY_ICON_KEYS = Object.keys(CATEGORY_ICON_MAP) as [
	TCategoryIconKey,
	...TCategoryIconKey[],
];

const CATEGORY_COLOR_KEYS = Object.keys(CATEGORY_COLOR_MAP) as [
	TCategoryColorKey,
	...TCategoryColorKey[],
];

export const categoryFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Category name is required")
		.max(100, "Category name must be 100 characters or less"),
	type: z.enum(CATEGORY_TYPES),
	parentId: z.string().nullable(),
	icon: z.enum(CATEGORY_ICON_KEYS),
	color: z.enum(CATEGORY_COLOR_KEYS),
});

export type CategoryFormInput = z.input<typeof categoryFormSchema>;
export type CategoryFormOutput = z.output<typeof categoryFormSchema>;

export const DEFAULT_CATEGORY_FORM_VALUES: CategoryFormInput = {
	name: "",
	type: "expense",
	parentId: null,
	icon: "wallet",
	color: "primary",
};

export interface IUseCategoryFormProps {
	defaultValues?: Partial<CategoryFormInput>;
	onSubmit: (values: CategoryFormOutput) => void | Promise<void>;
}

export const useCategoryForm = ({
	defaultValues,
	onSubmit,
}: IUseCategoryFormProps) => {
	return useAppForm({
		defaultValues: {
			...DEFAULT_CATEGORY_FORM_VALUES,
			...defaultValues,
		},
		validators: {
			onSubmit: categoryFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = categoryFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};
