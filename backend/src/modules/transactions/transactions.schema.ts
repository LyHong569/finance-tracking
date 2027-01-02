import z from "zod";

import { CURRENCY_CODES, TRANSACTION_TYPES } from "@/config/constants";
import { decimal } from "@/core/schemas/decimal";
import { paginationSchema } from "@/core/schemas/query";

const transactionBase = z.strictObject({
	type: z.enum(TRANSACTION_TYPES),
	walletId: z.uuid(),
	destinationWalletId: z.uuid().optional(),
	categoryId: z.uuid().optional(),
	date: z.coerce.date().optional(),
	amount: decimal,
	currency: z.enum(CURRENCY_CODES),
	destinationAmount: decimal.optional(),
	exchangeRate: decimal.optional(),
	note: z.string().trim().max(500).optional(),
});

export const createTransactionSchema = transactionBase.superRefine((v, ctx) => {
	const issue = (path: string, message: string) =>
		ctx.addIssue({ code: "custom", path: [path], message });

	if (v.type === "transfer") {
		if (!v.destinationWalletId)
			issue("destinationWalletId", "Required for transfer");
		if (!v.destinationAmount)
			issue("destinationAmount", "Required for transfer");
		if (v.categoryId) issue("categoryId", "Not allowed for transfer");
		if (v.destinationWalletId === v.walletId)
			issue("destinationWalletId", "Must differ from walletId");
	} else {
		if (!v.categoryId) issue("categoryId", "Required");
		if (v.destinationWalletId)
			issue("destinationWalletId", "Only allowed for transfer");
		if (v.destinationAmount)
			issue("destinationAmount", "Only allowed for transfer");
	}
});

export const updateTransactionSchema = transactionBase
	.pick({
		categoryId: true,
		amount: true,
		destinationAmount: true,
		exchangeRate: true,
		walletId: true,
		destinationWalletId: true,
		date: true,
		note: true,
	})
	.partial();

export const listTransactionsQuerySchema = paginationSchema.extend({
	type: z.enum(TRANSACTION_TYPES).optional(),
	walletId: z.uuid().optional(),
	categoryId: z.uuid().optional(),
	from: z.coerce.date().optional(),
	to: z.coerce.date().optional(),
	search: z.string().trim().min(1).optional(),
	sortBy: z.enum(["date", "createdAt", "amount"]).default("date"),
	sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type ListTransactionsQuery = z.infer<typeof listTransactionsQuerySchema>;
