import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { api, type QueryParams } from "@/lib/api";

import type { IApiTransaction } from "../interface";

export const TRANSACTION_QUERY_KEYS = {
	all: ["transactions"] as const,
	list: (options: QueryParams) =>
		[...TRANSACTION_QUERY_KEYS.all, "list", options] as const,
};

const getTransactions = async (options: QueryParams, signal?: AbortSignal) => {
	return await api.getPaginated<IApiTransaction>(
		"/api/transactions",
		options,
		signal,
	);
};

export const useGetTransactionList = (options: QueryParams) =>
	useQuery({
		queryKey: TRANSACTION_QUERY_KEYS.list(options),
		queryFn: ({ signal }) => getTransactions(options, signal),
		placeholderData: keepPreviousData,
	});
