import dayjs from "dayjs";
import { z } from "zod";

import { TRANSACTION_TYPES } from "@/configs/data";
import { useAppForm } from "@/lib/form";

export const transactionFormSchema = z
	.object({
		type: z.enum(TRANSACTION_TYPES),
		amount: z
			.number({ error: "Amount must be a number" })
			.nullable()
			.refine((val): val is number => val !== null && val > 0, {
				message: "Amount must be greater than 0",
			}),
		categoryId: z.string().nullable(),
		walletId: z.string().min(1, "Please select a wallet"),
		destinationWalletId: z.string().nullable(),
		destinationAmount: z
			.number({ error: "Destination amount must be a number" })
			.nullable(),
		date: z.string().min(1, "Please select a date"),
		note: z.string().max(500, "Note must be 500 characters or less"),
	})
	.superRefine((v, ctx) => {
		if (v.type === "transfer") {
			if (!v.destinationWalletId) {
				ctx.addIssue({
					code: "custom",
					path: ["destinationWalletId"],
					message: "Please select a destination wallet",
				});
			} else if (v.destinationWalletId === v.walletId) {
				ctx.addIssue({
					code: "custom",
					path: ["destinationWalletId"],
					message: "Destination wallet must differ from source wallet",
				});
			}
			if (v.destinationAmount !== null && v.destinationAmount <= 0) {
				ctx.addIssue({
					code: "custom",
					path: ["destinationAmount"],
					message: "Destination amount must be greater than 0",
				});
			}
		} else if (!v.categoryId) {
			ctx.addIssue({
				code: "custom",
				path: ["categoryId"],
				message: "Please select a category",
			});
		}
	});

export type TransactionFormInput = z.input<typeof transactionFormSchema>;
export type TransactionFormOutput = z.output<typeof transactionFormSchema>;

export const DEFAULT_TRANSACTION_FORM_VALUES: TransactionFormInput = {
	type: "expense",
	amount: null,
	categoryId: null,
	walletId: "",
	date: dayjs().format("YYYY-MM-DD"),
	destinationWalletId: null,
	destinationAmount: null,
	note: "",
};

export interface IUseTransactionFormProps {
	defaultValues?: Partial<TransactionFormInput>;
	onSubmit: (values: TransactionFormOutput) => void | Promise<void>;
}

export const useTransactionForm = ({
	defaultValues,
	onSubmit,
}: IUseTransactionFormProps) => {
	return useAppForm({
		defaultValues: {
			...DEFAULT_TRANSACTION_FORM_VALUES,
			date: dayjs().format("YYYY-MM-DD"),
			...defaultValues,
		},
		validators: {
			onSubmit: transactionFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = transactionFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};
