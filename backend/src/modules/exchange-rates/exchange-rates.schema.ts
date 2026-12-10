import z from "zod";

import { CURRENCY_CODES } from "@/config/constants";
import { decimal } from "@/core/schemas/decimal";
import { patchSchema } from "@/core/schemas/patch";
import { paginationSchema } from "@/core/schemas/query";

const currency = z.enum(CURRENCY_CODES);

export const createExchangeRateSchema = z
	.strictObject({
		baseCode: currency,
		quoteCode: currency,
		rate: decimal,
		effectiveDate: z.iso.date(),
	})
	.refine((v) => v.baseCode !== v.quoteCode, {
		path: ["quoteCode"],
		message: "Must differ from baseCode",
	});

export const updateExchangeRateSchema = patchSchema(
	z.strictObject({ rate: decimal, effectiveDate: z.iso.date() }),
);

export const listExchangeRatesQuerySchema = paginationSchema.extend({
	baseCode: currency.optional(),
	quoteCode: currency.optional(),
});

export const resolveExchangeRateQuerySchema = z
	.object({ from: currency, to: currency, date: z.iso.date().optional() })
	.refine((v) => v.from !== v.to, {
		path: ["to"],
		message: "Must differ from from",
	});

export type CreateExchangeRateInput = z.infer<typeof createExchangeRateSchema>;
export type UpdateExchangeRateInput = z.infer<typeof updateExchangeRateSchema>;
export type ListExchangeRatesQuery = z.infer<
	typeof listExchangeRatesQuerySchema
>;
export type ResolveExchangeRateQuery = z.infer<
	typeof resolveExchangeRateQuerySchema
>;
