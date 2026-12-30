import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";

import { EXCHANGE_RATE_QUERY_KEYS } from "./use-get-exchange-rate-list";

const deleteExchangeRate = async (id: ID) => {
	return await api.delete(`/api/exchange-rates/${id}`);
};

export const useDeleteExchangeRate = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: ID) => deleteExchangeRate(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: EXCHANGE_RATE_QUERY_KEYS.all,
			});
		},
	});
};
