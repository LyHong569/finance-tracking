import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import type { TCurrencyCode } from "@/types/interface";

import { EXCHANGE_RATES } from "../constants";
import type { IExchangeRateItem, IExchangeRateSummary } from "../interface";
import type { ExchangeRateFormOutput } from "./use-exchange-rate-form";

interface IUseExchangeRateOptions {
	initialData?: IExchangeRateItem[];
}

const getPairKey = (baseCode: TCurrencyCode, quoteCode: TCurrencyCode) =>
	`${baseCode}/${quoteCode}`;

export const useExchangeRate = (options: IUseExchangeRateOptions = {}) => {
	const { initialData = EXCHANGE_RATES } = options;

	const [rates, setRates] = useState<IExchangeRateItem[]>(initialData);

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

	const createRate = useCallback((values: ExchangeRateFormOutput) => {
		const created: IExchangeRateItem = {
			id: `rate-${Date.now()}`,
			baseCode: values.baseCode,
			quoteCode: values.quoteCode,
			rate: values.rate,
			effectiveDate: values.effectiveDate,
			source: "Manual Override",
		};
		setRates((prev) => [created, ...prev]);
		toast.success(
			`${values.baseCode} / ${values.quoteCode} rate added for ${values.effectiveDate}`,
		);
	}, []);

	const updateRate = useCallback(
		(id: string, values: ExchangeRateFormOutput) => {
			setRates((prev) =>
				prev.map((item) =>
					item.id === id
						? {
								...item,
								rate: values.rate,
								effectiveDate: values.effectiveDate,
							}
						: item,
				),
			);
			toast.success(`${values.baseCode} / ${values.quoteCode} rate updated`);
		},
		[],
	);

	const deleteRate = useCallback((rate: IExchangeRateItem) => {
		setRates((prev) => prev.filter((item) => item.id !== rate.id));
		toast.success(
			`${rate.baseCode} / ${rate.quoteCode} (${rate.effectiveDate}) removed`,
			{
				action: {
					label: "Undo",
					onClick: () => setRates((prev) => [rate, ...prev]),
				},
			},
		);
	}, []);

	return {
		rates: sortedRates,
		pairSummaries,
		activeRateIds,
		getActiveRate,
		createRate,
		updateRate,
		deleteRate,
	};
};
