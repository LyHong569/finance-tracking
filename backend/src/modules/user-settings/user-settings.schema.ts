import z from "zod";

import { CURRENCY_CODES } from "@/config/constants";
import { patchSchema } from "@/core/schemas/patch";

const isTimeZone = (timeZone: string) => {
	try {
		new Intl.DateTimeFormat("en-US", { timeZone });
		return true;
	} catch {
		return false;
	}
};

export const updateUserSettingsSchema = patchSchema(
	z.strictObject({
		baseCurrency: z.enum(CURRENCY_CODES),
		timezone: z.string().refine(isTimeZone, "Invalid timezone"),
	}),
);

export type UpdateUserSettingsInput = z.infer<typeof updateUserSettingsSchema>;
