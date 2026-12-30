import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { TCurrencyCode } from "@/types/interface";

import type { IApiExchangeRate } from "../interface";
import { EXCHANGE_RATE_QUERY_KEYS } from "./use-get-exchange-rate-list";

export interface CreateExchangeRatePayload {
	baseCode: TCurrencyCode;
	quoteCode: TCurrencyCode;
	rate: string;
	effectiveDate: string;
}

export interface UpdateExchangeRatePayload {
	rate?: string;
	effectiveDate?: string;
}

export type SaveExchangeRateVariables =
	| { id?: undefined; body: CreateExchangeRatePayload }
	| { id: ID; body: UpdateExchangeRatePayload };

const requestCreateExchangeRate = async (body: CreateExchangeRatePayload) => {
	return await api.post<IApiExchangeRate>("/api/exchange-rates", body);
};

const requestUpdateExchangeRate = async (
	id: ID,
	body: UpdateExchangeRatePayload,
) => {
	return await api.patch<IApiExchangeRate>(`/api/exchange-rates/${id}`, body);
};

export const useSaveExchangeRate = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, body }: SaveExchangeRateVariables) => {
			if (id !== undefined) return requestUpdateExchangeRate(id, body);
			return requestCreateExchangeRate(body);
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: EXCHANGE_RATE_QUERY_KEYS.all,
			});
		},
	});
};
