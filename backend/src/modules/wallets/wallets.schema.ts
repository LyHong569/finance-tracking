import z from "zod";

import { CURRENCY_CODES, WALLET_TYPES } from "@/config/constants";
import { signedDecimal } from "@/core/schemas/decimal";
import { patchSchema } from "@/core/schemas/patch";

const walletBase = z.strictObject({
	name: z.string().trim().min(1).max(100),
	type: z.enum(WALLET_TYPES),
	currency: z.enum(CURRENCY_CODES),
	provider: z.string().trim().max(100).optional(),
	openingBalance: signedDecimal.optional(),
	isArchived: z.boolean().optional(),
});

export const createWalletSchema = walletBase.omit({ isArchived: true });

export const updateWalletSchema = patchSchema(
	walletBase.omit({ currency: true }),
);

export const listWalletsQuerySchema = z.object({
	includeArchived: z.stringbool().default(false),
});

export type CreateWalletInput = z.infer<typeof createWalletSchema>;
export type UpdateWalletInput = z.infer<typeof updateWalletSchema>;
export type ListWalletsQuery = z.infer<typeof listWalletsQuerySchema>;
