import { CURRENCY_CODES } from "@/configs/data";
import type { TCurrencyCode } from "@/types/interface";

import type { ICurrencyMeta, IExchangeRateItem } from "./interface";

export const CURRENCY_META: Record<TCurrencyCode, ICurrencyMeta> = {
	USD: {
		code: "USD",
		name: "US Dollar",
		symbol: "$",
		decimals: 2,
	},
	KHR: {
		code: "KHR",
		name: "Cambodian Riel",
		symbol: "៛",
		decimals: 2,
	},
};

export const CURRENCY_OPTIONS = CURRENCY_CODES.map((code) => ({
	value: code,
	label: code,
}));

export const formatRateValue = (rate: number, quoteCode: TCurrencyCode) => {
	const maxDecimals = rate < 1 ? 6 : 2;
	const minDecimals = rate < 1 ? 4 : 2;

	return `${rate.toLocaleString("en-US", {
		minimumFractionDigits: minDecimals,
		maximumFractionDigits: maxDecimals,
	})} ${quoteCode}`;
};

export const EXCHANGE_RATES: IExchangeRateItem[] = [
	{
		id: "rate-1",
		baseCode: "USD",
		quoteCode: "KHR",
		rate: 4050,
		effectiveDate: "2026-12-21",
		source: "Manual Override",
	},
	{
		id: "rate-2",
		baseCode: "KHR",
		quoteCode: "USD",
		rate: 0.000247,
		effectiveDate: "2026-12-21",
		source: "Manual Override",
	},
	{
		id: "rate-3",
		baseCode: "USD",
		quoteCode: "KHR",
		rate: 4045,
		effectiveDate: "2026-12-14",
		source: "NBC Reference",
	},
	{
		id: "rate-4",
		baseCode: "KHR",
		quoteCode: "USD",
		rate: 0.000247,
		effectiveDate: "2026-12-14",
		source: "NBC Reference",
	},
	{
		id: "rate-5",
		baseCode: "USD",
		quoteCode: "KHR",
		rate: 4060,
		effectiveDate: "2026-12-01",
		source: "Manual Override",
	},
];
