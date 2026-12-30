import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { TBudgetPeriod } from "@/types/interface";

import type { IApiBudget } from "../interface";
import { BUDGET_QUERY_KEYS } from "./use-get-budget-list";

export interface SaveBudgetPayload {
	name: string;
	amount: string;
	period: TBudgetPeriod;
	startDate: string;
	categoryId?: string | null;
	endDate?: string | null;
}

export interface SaveBudgetVariables {
	id?: ID;
	body: SaveBudgetPayload;
}

const requestCreateBudget = async (body: SaveBudgetPayload) => {
	return await api.post<IApiBudget>("/api/budgets", body);
};

const requestUpdateBudget = async (
	id: ID,
	body: Partial<SaveBudgetPayload>,
) => {
	return await api.patch<IApiBudget>(`/api/budgets/${id}`, body);
};

export const useSaveBudget = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, body }: SaveBudgetVariables) => {
			if (id !== undefined) return requestUpdateBudget(id, body);
			return requestCreateBudget(body);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: BUDGET_QUERY_KEYS.all });
		},
	});
};
