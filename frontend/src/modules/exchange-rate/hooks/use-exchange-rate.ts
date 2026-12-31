import { useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";

import type { TCurrencyCode } from "@/types/interface";
import { getErrorMessage } from "@/utils/errors";

import type {
	IApiExchangeRate,
	IExchangeRateItem,
	IExchangeRateSummary,
} from "../interface";
import { useDeleteExchangeRate } from "./use-delete-exchange-rate";
import type { ExchangeRateFormOutput } from "./use-exchange-rate-form";
import { useGetExchangeRateList } from "./use-get-exchange-rate-list";
import { useSaveExchangeRate } from "./use-save-exchange-rate";

const getPairKey = (baseCode: TCurrencyCode, quoteCode: TCurrencyCode) =>
	`${baseCode}/${quoteCode}`;

export const mapApiExchangeRate = (
	row: IApiExchangeRate,
): IExchangeRateItem => ({
	id: row.id,
	baseCode: row.baseCode,
	quoteCode: row.quoteCode,
	rate: Number(row.rate),
	effectiveDate: row.effectiveDate,
	source: "Manual",
});

export const useExchangeRate = () => {
	const exchangeRatesQuery = useGetExchangeRateList({ limit: 100 });
	const saveExchangeRateMutation = useSaveExchangeRate();
	const deleteExchangeRateMutation = useDeleteExchangeRate();

	useEffect(() => {
		if (exchangeRatesQuery.error) {
			toast.error(
				getErrorMessage(
					exchangeRatesQuery.error,
					"Failed to load exchange rates",
				),
			);
		}
	}, [exchangeRatesQuery.error]);

	const rates = useMemo(
		() => (exchangeRatesQuery.data?.data ?? []).map(mapApiExchangeRate),
		[exchangeRatesQuery.data],
	);

	const sortedRates = useMemo(
		() =>
			[...rates].sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate)),
		[rates],
	);

	const pairSummaries = useMemo<IExchangeRateSummary[]>(() => {
		const grouped = new Map<string, IExchangeRateItem[]>();

		for (const item of sortedRates) {
			const key = getPairKey(item.baseCode, item.quoteCode);
			const list = grouped.get(key) ?? [];
			list.push(item);
			grouped.set(key, list);
		}

		return Array.from(grouped.entries()).map(([pairKey, items]) => {
			const [activeRate, previousRate] = items;
			const changePercent =
				previousRate && previousRate.rate > 0
					? ((activeRate.rate - previousRate.rate) / previousRate.rate) * 100
					: null;

			return {
				pairKey,
				baseCode: activeRate.baseCode,
				quoteCode: activeRate.quoteCode,
				activeRate,
				changePercent,
			};
		});
	}, [sortedRates]);

	const activeRateIds = useMemo(
		() => new Set(pairSummaries.map((summary) => summary.activeRate.id)),
		[pairSummaries],
	);

	const getActiveRate = useCallback(
		(from: TCurrencyCode, to: TCurrencyCode): number | null => {
			if (from === to) return 1;

			const direct = pairSummaries.find(
				(s) => s.baseCode === from && s.quoteCode === to,
			);
			if (direct) return direct.activeRate.rate;

			const inverse = pairSummaries.find(
				(s) => s.baseCode === to && s.quoteCode === from,
			);
			if (inverse && inverse.activeRate.rate > 0) {
				return 1 / inverse.activeRate.rate;
			}

			return null;
		},
		[pairSummaries],
	);

	const createRate = useCallback(
		async (values: ExchangeRateFormOutput) => {
			try {
				await saveExchangeRateMutation.mutateAsync({
					body: {
						baseCode: values.baseCode,
						quoteCode: values.quoteCode,
						rate: String(values.rate),
						effectiveDate: values.effectiveDate,
					},
				});
				toast.success(
					`${values.baseCode} / ${values.quoteCode} rate added for ${values.effectiveDate}`,
				);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to add exchange rate"));
				return false;
			}
		},
		[saveExchangeRateMutation],
	);

	const updateRate = useCallback(
		async (id: string, values: ExchangeRateFormOutput) => {
			try {
				await saveExchangeRateMutation.mutateAsync({
					id,
					body: {
						rate: String(values.rate),
						effectiveDate: values.effectiveDate,
					},
				});
				toast.success(`${values.baseCode} / ${values.quoteCode} rate updated`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update exchange rate"));
				return false;
			}
		},
		[saveExchangeRateMutation],
	);

	const deleteRate = useCallback(
		async (rate: IExchangeRateItem) => {
			try {
				await deleteExchangeRateMutation.mutateAsync(rate.id);
				toast.success(
					`${rate.baseCode} / ${rate.quoteCode} (${rate.effectiveDate}) removed`,
				);
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to remove exchange rate"));
			}
		},
		[deleteExchangeRateMutation],
	);

	return {
		rates: sortedRates,
		isLoading: exchangeRatesQuery.isLoading,
		isDeleting: deleteExchangeRateMutation.isPending,
		pairSummaries,
		activeRateIds,
		getActiveRate,
		createRate,
		updateRate,
		deleteRate,
		refetch: exchangeRatesQuery.refetch,
	};
};
