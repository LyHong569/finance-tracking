import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { BUDGET_QUERY_KEYS } from "@/modules/budget/hooks/use-get-budget-list";
import { WALLET_QUERY_KEYS } from "@/modules/wallet/hooks/use-get-wallet-list";
import type { TCurrencyCode } from "@/types/interface";

import type { IApiTransaction, ITransactionType } from "../interface";
import { TRANSACTION_QUERY_KEYS } from "./use-get-transaction-list";

export interface SaveTransactionPayload {
	type: ITransactionType;
	walletId: string;
	destinationWalletId?: string | null;
	categoryId?: string | null;
	amount: string;
	currency: TCurrencyCode;
	destinationAmount?: string | null;
	exchangeRate?: string;
	note?: string;
}

export interface SaveTransactionVariables {
	id?: ID;
	body: SaveTransactionPayload;
}

const requestCreateTransaction = async (body: SaveTransactionPayload) => {
	return await api.post<IApiTransaction>("/api/transactions", body);
};

const requestUpdateTransaction = async (
	id: ID,
	body: Partial<SaveTransactionPayload>,
) => {
	return await api.patch<IApiTransaction>(`/api/transactions/${id}`, body);
};

export const useSaveTransaction = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, body }: SaveTransactionVariables) => {
			if (id) return requestUpdateTransaction(id, body);
			return requestCreateTransaction(body);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: TRANSACTION_QUERY_KEYS.all,
			});
			void queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEYS.all });
			void queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEYS.all });
		},
	});
};
