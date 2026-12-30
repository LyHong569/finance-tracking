import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";

import { BUDGET_QUERY_KEYS } from "./use-get-budget-list";

const deleteBudget = async (id: ID) => {
	return await api.delete(`/api/budgets/${id}`);
};

export const useDeleteBudget = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: ID) => deleteBudget(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEYS.all });
		},
	});
};
