import z from "zod";

import { BUDGET_PERIODS } from "@/config/constants";
import { decimal } from "@/core/schemas/decimal";
import { patchSchema } from "@/core/schemas/patch";
import { paginationSchema } from "@/core/schemas/query";

const budgetBase = z.strictObject({
	categoryId: z.uuid().optional(),
	name: z.string().trim().min(1).max(100),
	amount: decimal,
	period: z.enum(BUDGET_PERIODS),
	startDate: z.iso.date(),
	endDate: z.iso.date().optional(),
});

type BudgetRange = {
	period: (typeof BUDGET_PERIODS)[number];
	startDate: string;
	endDate?: string | null;
};

export const budgetRangeError = ({
	period,
	startDate,
	endDate,
}: BudgetRange) => {
	if (period === "custom" && !endDate) return "Custom budgets need an endDate";
	if (endDate && endDate < startDate) return "Must be on or after startDate";
};

export const createBudgetSchema = budgetBase.superRefine((v, ctx) => {
	const message = budgetRangeError(v);
	if (message) ctx.addIssue({ code: "custom", path: ["endDate"], message });
});

export const updateBudgetSchema = patchSchema(budgetBase);

export const listBudgetsQuerySchema = paginationSchema.extend({
	categoryId: z.uuid().optional(),
	period: z.enum(BUDGET_PERIODS).optional(),
	from: z.iso.date().optional(),
	to: z.iso.date().optional(),
	search: z.string().trim().min(1).optional(),
});

export const budgetHistoryQuerySchema = z.strictObject({
	limit: z.coerce.number().int().min(1).max(24).default(12),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;
export type ListBudgetsQuery = z.infer<typeof listBudgetsQuerySchema>;
export type BudgetHistoryQuery = z.infer<typeof budgetHistoryQuerySchema>;
