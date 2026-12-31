import { CURRENCY_CODES } from "@/configs/data";
import type { TCurrencyCode } from "@/types/interface";

import type { ICurrencyMeta } from "./interface";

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
