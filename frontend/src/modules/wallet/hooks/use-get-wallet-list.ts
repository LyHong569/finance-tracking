import { useQuery } from "@tanstack/react-query";

import { api, type QueryParams } from "@/lib/api";

import type { IApiWallet } from "../interface";

export const WALLET_QUERY_KEYS = {
	all: ["wallets"] as const,
	list: (options?: QueryParams) =>
		[...WALLET_QUERY_KEYS.all, "list", options ?? {}] as const,
};

const getWallets = async (options?: QueryParams, signal?: AbortSignal) => {
	return await api.get<IApiWallet[]>("/api/wallets", options, signal);
};

export const useGetWalletList = (options?: QueryParams) =>
	useQuery({
		queryKey: WALLET_QUERY_KEYS.list(options),
		queryFn: ({ signal }) => getWallets(options, signal),
	});
