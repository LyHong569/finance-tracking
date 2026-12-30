import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { TCurrencyCode } from "@/types/interface";
import { getErrorMessage } from "@/utils/errors";

import type {
	IApiExchangeRate,
	IExchangeRateItem,
	IExchangeRateSummary,
} from "../interface";
import type { ExchangeRateFormOutput } from "./use-exchange-rate-form";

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
	const [rates, setRates] = useState<IExchangeRateItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	const fetchRates = useCallback(async (signal?: AbortSignal) => {
		setIsLoading(true);
		try {
			const res = await api.getPaginated<IApiExchangeRate>(
				"/api/exchange-rates",
				{ limit: 100 },
				signal,
			);
			setRates(res.data.map(mapApiExchangeRate));
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError") return;
			toast.error(getErrorMessage(error, "Failed to load exchange rates"));
		} finally {
			if (!signal?.aborted) setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		void fetchRates(controller.signal);
		return () => controller.abort();
	}, [fetchRates]);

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

	const createRate = useCallback(async (values: ExchangeRateFormOutput) => {
		try {
			const created = await api.post<IApiExchangeRate>("/api/exchange-rates", {
				baseCode: values.baseCode,
				quoteCode: values.quoteCode,
				rate: String(values.rate),
				effectiveDate: values.effectiveDate,
			});
			const item = mapApiExchangeRate(created);
			setRates((prev) => [item, ...prev]);
			toast.success(
				`${values.baseCode} / ${values.quoteCode} rate added for ${values.effectiveDate}`,
			);
			return true;
		} catch (error) {
			toast.error(getErrorMessage(error, "Failed to add exchange rate"));
			return false;
		}
	}, []);

	const updateRate = useCallback(
		async (id: string, values: ExchangeRateFormOutput) => {
			try {
				const updated = await api.patch<IApiExchangeRate>(
					`/api/exchange-rates/${id}`,
					{
						rate: String(values.rate),
						effectiveDate: values.effectiveDate,
					},
				);
				const item = mapApiExchangeRate(updated);
				setRates((prev) => prev.map((r) => (r.id === id ? item : r)));
				toast.success(`${values.baseCode} / ${values.quoteCode} rate updated`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update exchange rate"));
				return false;
			}
		},
		[],
	);

	const deleteRate = useCallback(async (rate: IExchangeRateItem) => {
		try {
			await api.delete(`/api/exchange-rates/${rate.id}`);
			setRates((prev) => prev.filter((item) => item.id !== rate.id));
			toast.success(
				`${rate.baseCode} / ${rate.quoteCode} (${rate.effectiveDate}) removed`,
			);
		} catch (error) {
			toast.error(getErrorMessage(error, "Failed to remove exchange rate"));
		}
	}, []);

	return {
		rates: sortedRates,
		isLoading,
		pairSummaries,
		activeRateIds,
		getActiveRate,
		createRate,
		updateRate,
		deleteRate,
		refetch: fetchRates,
	};
};
