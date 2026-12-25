import dayjs from "dayjs";
import z from "zod";

import { BUDGET_PERIODS } from "@/configs/data";
import { useAppForm } from "@/lib/form";

export const budgetFormSchema = z
	.object({
		name: z
			.string()
			.trim()
			.min(1, "Budget name is required")
			.max(100, "Budget name must be 100 characters or less"),
		categoryId: z.string().nullable(),
		amount: z
			.number({ error: "Budget limit must be a number" })
			.nullable()
			.refine((val): val is number => val !== null && val > 0, {
				message: "Budget limit must be greater than 0",
			}),
		period: z.enum(BUDGET_PERIODS),
		startDate: z.string().min(1, "Please select a start date"),
		endDate: z.string(),
	})
	.superRefine((v, ctx) => {
		if (v.period === "custom" && !v.endDate) {
			ctx.addIssue({
				code: "custom",
				path: ["endDate"],
				message: "Custom budgets require an end date",
			});
		}
		if (v.endDate && v.startDate && v.endDate < v.startDate) {
			ctx.addIssue({
				code: "custom",
				path: ["endDate"],
				message: "End date must be on or after start date",
			});
		}
	});

export type BudgetFormInput = z.input<typeof budgetFormSchema>;
export type BudgetFormOutput = z.output<typeof budgetFormSchema>;

export const DEFAULT_BUDGET_FORM_VALUES: BudgetFormInput = {
	name: "",
	categoryId: null,
	amount: null,
	period: "monthly",
	startDate: dayjs().startOf("month").format("YYYY-MM-DD"),
	endDate: "",
};

export interface IUseBudgetFormProps {
	defaultValues?: Partial<BudgetFormInput>;
	onSubmit: (values: BudgetFormOutput) => void | Promise<void>;
}

export const useBudgetForm = ({
	defaultValues,
	onSubmit,
}: IUseBudgetFormProps) => {
	return useAppForm({
		defaultValues: {
			...DEFAULT_BUDGET_FORM_VALUES,
			...defaultValues,
		},
		validators: {
			onSubmit: budgetFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = budgetFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};
