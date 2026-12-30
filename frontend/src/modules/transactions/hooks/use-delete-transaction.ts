import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { BUDGET_QUERY_KEYS } from "@/modules/budget/hooks/use-get-budget-list";
import { WALLET_QUERY_KEYS } from "@/modules/wallet/hooks/use-get-wallet-list";

import { TRANSACTION_QUERY_KEYS } from "./use-get-transaction-list";

const deleteTransaction = async (id: ID) => {
	return await api.delete(`/api/transactions/${id}`);
};

export const useDeleteTransaction = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: ID) => deleteTransaction(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: TRANSACTION_QUERY_KEYS.all,
			});
			void queryClient.invalidateQueries({ queryKey: WALLET_QUERY_KEYS.all });
			void queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEYS.all });
		},
	});
};
