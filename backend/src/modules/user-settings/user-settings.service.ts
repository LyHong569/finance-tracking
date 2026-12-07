import { AppError } from "@/core/http/errors";

import { userSettingsRepository as repo } from "./user-settings.repository";
import type { UpdateUserSettingsInput } from "./user-settings.schema";

const get = async (userId: string) =>
	(await repo.find(userId)) ?? repo.upsert(userId);

export const userSettingsService = {
	get,

	async update(userId: string, input: UpdateUserSettingsInput) {
		const current = await get(userId);

		const changesCurrency =
			input.baseCurrency && input.baseCurrency !== current.baseCurrency;
		if (changesCurrency && (await repo.countTransactions(userId)) > 0) {
			throw new AppError("BASE_CURRENCY_LOCKED");
		}

		return repo.upsert(userId, input);
	},
};
