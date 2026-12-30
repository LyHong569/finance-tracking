import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { TCurrencyCode } from "@/types/interface";

import type { IApiWallet, IWalletType } from "../interface";
import { WALLET_QUERY_KEYS } from "./use-get-wallet-list";

export interface CreateWalletPayload {
	name: string;
	type: IWalletType;
	currency: TCurrencyCode;
	openingBalance: string;
	provider?: string | null;
}

export interface UpdateWalletPayload {
	name?: string;
	type?: IWalletType;
	openingBalance?: string;
	provider?: string | null;
	isArchived?: boolean;
}

export type SaveWalletVariables =
	| { id?: undefined; body: CreateWalletPayload }
	| { id: ID; body: UpdateWalletPayload };

const requestCreateWallet = async (body: CreateWalletPayload) => {
	return await api.post<IApiWallet>("/api/wallets", body);
};

const requestUpdateWallet = async (id: ID, body: UpdateWalletPayload) => {
	return await api.patch<IApiWallet>(`/api/wallets/${id}`, body);
};

export const useSaveWallet = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, body }: SaveWalletVariables) => {
			if (id !== undefined) return requestUpdateWallet(id, body);
			return requestCreateWallet(body);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEYS.all });
		},
	});
};
