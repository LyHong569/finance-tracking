import { useQuery } from "@tanstack/react-query";

import { api, type QueryParams } from "@/lib/api";

import type { IApiBudget } from "../interface";

export const BUDGET_QUERY_KEYS = {
	all: ["budgets"] as const,
	list: (options?: QueryParams) =>
		[...BUDGET_QUERY_KEYS.all, "list", options ?? {}] as const,
	history: (id: ID, limit?: number) =>
		[...BUDGET_QUERY_KEYS.all, "history", id, limit ?? 12] as const,
};

const getBudgets = async (options?: QueryParams, signal?: AbortSignal) => {
	return await api.getPaginated<IApiBudget>("/api/budgets", options, signal);
};

export const useGetBudgetList = (options?: QueryParams) =>
	useQuery({
		queryKey: BUDGET_QUERY_KEYS.list(options),
		queryFn: ({ signal }) => getBudgets(options, signal),
	});
