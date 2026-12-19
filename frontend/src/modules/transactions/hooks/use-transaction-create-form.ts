import { useForm } from "@tanstack/react-form";
import { z } from "zod";

export const transactionFormSchema = z
	.object({
		type: z.enum(["income", "expense", "transfer"]),
		amount: z
			.number({ error: "Amount must be a number" })
			.nullable()
			.refine((val): val is number => val !== null && val > 0, {
				message: "Amount must be greater than 0",
			}),
		categoryId: z.number({ error: "Please select a category" }).nullable(),
		walletId: z
			.number({ error: "Please select a wallet" })
			.nullable()
			.refine((val): val is number => val !== null && val > 0, {
				message: "Please select a wallet",
			}),
		destinationWalletId: z
			.number({ error: "Please select a destination wallet" })
			.nullable(),
		date: z.string().min(1, "Please select a date"),
		time: z.string().min(1, "Please select a time"),
		note: z.string(),
	})
	.superRefine((data, ctx) => {
		if (data.type === "transfer") {
			if (!data.destinationWalletId || data.destinationWalletId <= 0) {
				ctx.addIssue({
					code: "custom",
					path: ["destinationWalletId"],
					message: "Please select a destination wallet",
				});
			} else if (data.destinationWalletId === data.walletId) {
				ctx.addIssue({
					code: "custom",
					path: ["destinationWalletId"],
					message: "Destination wallet must be different from source wallet",
				});
			}
		} else {
			if (!data.categoryId || data.categoryId <= 0) {
				ctx.addIssue({
					code: "custom",
					path: ["categoryId"],
					message: "Please select a category",
				});
			}
		}
	});

export type TransactionFormInput = z.input<typeof transactionFormSchema>;
export type TransactionFormOutput = z.output<typeof transactionFormSchema>;

export const DEFAULT_TRANSACTION_FORM_VALUES: TransactionFormInput = {
	type: "expense",
	amount: null,
	categoryId: null,
	walletId: null,
	destinationWalletId: null,
	date: new Date().toString(),
	time: "",
	note: "",
};

export interface UseTransactionCreateFormProps {
	defaultValues?: Partial<TransactionFormInput>;
	onSubmit: (values: TransactionFormOutput) => void | Promise<void>;
}

export const useTransactionCreateForm = ({
	defaultValues,
	onSubmit,
}: UseTransactionCreateFormProps) => {
	return useForm({
		defaultValues: {
			...DEFAULT_TRANSACTION_FORM_VALUES,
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
