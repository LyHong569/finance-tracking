import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";

import type { IApiBudgetHistoryResponse } from "../interface";
import { BUDGET_QUERY_KEYS } from "./use-get-budget-list";

const getBudgetHistory = async (id: ID, limit = 12, signal?: AbortSignal) => {
	return await api.get<IApiBudgetHistoryResponse>(
		`/api/budgets/${id}/history`,
		{ limit },
		signal,
	);
};

export const useGetBudgetHistory = (id: ID | null | undefined, limit = 12) =>
	useQuery({
		queryKey: BUDGET_QUERY_KEYS.history(id ?? "", limit),
		queryFn: ({ signal }) => getBudgetHistory(id as ID, limit, signal),
		enabled: Boolean(id),
	});
