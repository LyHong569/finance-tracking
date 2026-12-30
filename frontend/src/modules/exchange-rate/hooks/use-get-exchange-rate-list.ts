import { useQuery } from "@tanstack/react-query";

import { api, type QueryParams } from "@/lib/api";

import type { IApiExchangeRate } from "../interface";

export const EXCHANGE_RATE_QUERY_KEYS = {
	all: ["exchange-rates"] as const,
	list: (options?: QueryParams) =>
		[...EXCHANGE_RATE_QUERY_KEYS.all, "list", options ?? {}] as const,
};

const getExchangeRates = async (
	options?: QueryParams,
	signal?: AbortSignal,
) => {
	return await api.getPaginated<IApiExchangeRate>(
		"/api/exchange-rates",
		options,
		signal,
	);
};

export const useGetExchangeRateList = (options?: QueryParams) =>
	useQuery({
		queryKey: EXCHANGE_RATE_QUERY_KEYS.list(options),
		queryFn: ({ signal }) => getExchangeRates(options, signal),
	});
