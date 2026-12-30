import { useQuery } from "@tanstack/react-query";

import { api, type QueryParams } from "@/lib/api";

import type { IApiCategory } from "../interface";

export const CATEGORY_QUERY_KEYS = {
	all: ["categories"] as const,
	list: (options?: QueryParams) =>
		[...CATEGORY_QUERY_KEYS.all, "list", options ?? {}] as const,
};

const getCategories = async (options?: QueryParams, signal?: AbortSignal) => {
	return await api.get<IApiCategory[]>("/api/categories", options, signal);
};

export const useGetCategoryList = (options?: QueryParams) =>
	useQuery({
		queryKey: CATEGORY_QUERY_KEYS.list(options),
		queryFn: ({ signal }) => getCategories(options, signal),
	});
