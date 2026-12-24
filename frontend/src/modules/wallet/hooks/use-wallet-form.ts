import z from "zod";

import { CURRENCY_CODES, WALLET_TYPES } from "@/configs/data";
import { useAppForm } from "@/lib/form";

export const walletFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "Wallet name is required")
		.max(100, "Wallet name must be 100 characters or less"),
	type: z.enum(WALLET_TYPES),
	currency: z.enum(CURRENCY_CODES),
	provider: z
		.string()
		.trim()
		.max(100, "Provider must be 100 characters or less")
		.optional(),
	openingBalance: z
		.number({ error: "Balance must be a number" })
		.nullable()
		.refine((val): val is number => val !== null, {
			message: "Opening balance is required",
		}),
	isArchived: z.boolean().optional(),
});

export type WalletFormInput = z.input<typeof walletFormSchema>;
export type WalletFormOutput = z.output<typeof walletFormSchema>;

export const DEFAULT_WALLET_FORM_VALUES: WalletFormInput = {
	name: "",
	type: "bank",
	currency: "USD",
	openingBalance: 0,
	provider: "",
	isArchived: false,
};

export interface IUseWalletFormProps {
	defaultValues?: Partial<WalletFormInput>;
	onSubmit: (values: WalletFormOutput) => void | Promise<void>;
}

export const useWalletForm = ({
	defaultValues,
	onSubmit,
}: IUseWalletFormProps) => {
	return useAppForm({
		defaultValues: {
			...DEFAULT_WALLET_FORM_VALUES,
			...defaultValues,
		},
		validators: {
			onSubmit: walletFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = walletFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};
