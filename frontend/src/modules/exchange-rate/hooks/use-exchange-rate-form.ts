import dayjs from "dayjs";
import z from "zod";

import { CURRENCY_CODES } from "@/configs/data";
import { useAppForm } from "@/lib/form";

const currency = z.enum(CURRENCY_CODES);

export const exchangeRateFormSchema = z
	.object({
		baseCode: currency,
		quoteCode: currency,
		rate: z
			.number({ error: "Rate must be a number" })
			.nullable()
			.refine((val): val is number => val !== null && val > 0, {
				message: "Rate must be greater than 0",
			}),
		effectiveDate: z.string().min(1, "Please select an effective date"),
	})
	.refine((v) => v.baseCode !== v.quoteCode, {
		path: ["quoteCode"],
		message: "Quote currency must differ from base currency",
	});

export type ExchangeRateFormInput = z.input<typeof exchangeRateFormSchema>;
export type ExchangeRateFormOutput = z.output<typeof exchangeRateFormSchema>;

export const DEFAULT_EXCHANGE_RATE_FORM_VALUES: ExchangeRateFormInput = {
	baseCode: "USD",
	quoteCode: "KHR",
	rate: null,
	effectiveDate: dayjs().format("YYYY-MM-DD"),
};

export interface IUseExchangeRateFormProps {
	defaultValues?: Partial<ExchangeRateFormInput>;
	onSubmit: (values: ExchangeRateFormOutput) => void | Promise<void>;
}

export const useExchangeRateForm = ({
	defaultValues,
	onSubmit,
}: IUseExchangeRateFormProps) => {
	return useAppForm({
		defaultValues: {
			...DEFAULT_EXCHANGE_RATE_FORM_VALUES,
			...defaultValues,
		},
		validators: {
			onSubmit: exchangeRateFormSchema,
		},
		onSubmit: async ({ value }) => {
			const parsed = exchangeRateFormSchema.safeParse(value);
			if (parsed.success) {
				await onSubmit(parsed.data);
			}
		},
	});
};
