import { todayIn } from "@/core/date";
import { AppError } from "@/core/http/errors";
import { toPaginated } from "@/core/schemas/query";
import { userSettingsService } from "@/modules/user-settings/user-settings.service";

import { exchangeRateRepository as repo } from "./exchange-rates.repository";
import type {
	CreateExchangeRateInput,
	ListExchangeRatesQuery,
	ResolveExchangeRateQuery,
	UpdateExchangeRateInput,
} from "./exchange-rates.schema";

const getById = async (userId: string, id: string) => {
	const rate = await repo.findById(userId, id);
	if (!rate) {
		throw new AppError("EXCHANGE_RATE_NOT_FOUND");
	}
	return rate;
};

const resolve = async (
	userId: string,
	{ from, to, date }: ResolveExchangeRateQuery,
) => {
	const day = date ?? todayIn((await userSettingsService.get(userId)).timezone);
	const found = await repo.findLatest(userId, from, to, day);
	if (!found) {
		throw new AppError("EXCHANGE_RATE_NOT_FOUND", { from, to, date: day });
	}
	return { from, to, date: day, ...found };
};

export const exchangeRateService = {
	getById,
	resolve,

	async rateToBaseCurrency(userId: string, currency: string) {
		const { baseCurrency, timezone } = await userSettingsService.get(userId);
		if (currency === baseCurrency) return "1";

		const date = todayIn(timezone);
		const found = await repo.findLatest(userId, currency, baseCurrency, date);
		if (!found) {
			throw new AppError("EXCHANGE_RATE_REQUIRED", {
				from: currency,
				to: baseCurrency,
				date,
			});
		}
		return found.rate;
	},

	async list(userId: string, query: ListExchangeRatesQuery) {
		const { rows, total } = await repo.findMany(userId, query);
		return toPaginated(rows, total, query);
	},

	create: (userId: string, input: CreateExchangeRateInput) =>
		repo.create({ ...input, userId }),

	async update(userId: string, id: string, input: UpdateExchangeRateInput) {
		const rate = await repo.update(userId, id, input);
		if (!rate) {
			throw new AppError("EXCHANGE_RATE_NOT_FOUND");
		}
		return rate;
	},

	async remove(userId: string, id: string) {
		if (!(await repo.delete(userId, id))) {
			throw new AppError("EXCHANGE_RATE_NOT_FOUND");
		}
	},
};
