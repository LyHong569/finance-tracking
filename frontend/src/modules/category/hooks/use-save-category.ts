import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { TCategoryType } from "@/types/interface";

import type { IApiCategory } from "../interface";
import { CATEGORY_QUERY_KEYS } from "./use-get-category-list";

export interface CreateCategoryPayload {
	name: string;
	type: TCategoryType;
	parentId?: string | null;
	icon?: string | null;
	color?: string | null;
}

export interface UpdateCategoryPayload {
	name?: string;
	parentId?: string | null;
	icon?: string | null;
	color?: string | null;
	isArchived?: boolean;
}

export type SaveCategoryVariables =
	| { id?: undefined; body: CreateCategoryPayload }
	| { id: ID; body: UpdateCategoryPayload };

const requestCreateCategory = async (body: CreateCategoryPayload) => {
	return await api.post<IApiCategory>("/api/categories", body);
};

const requestUpdateCategory = async (id: ID, body: UpdateCategoryPayload) => {
	return await api.patch<IApiCategory>(`/api/categories/${id}`, body);
};

export const useSaveCategory = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, body }: SaveCategoryVariables) => {
			if (id !== undefined) return requestUpdateCategory(id, body);
			return requestCreateCategory(body);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: CATEGORY_QUERY_KEYS.all,
			});
		},
	});
};
