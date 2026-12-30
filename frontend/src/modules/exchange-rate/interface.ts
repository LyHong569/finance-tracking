import type { TCurrencyCode } from "@/types/interface";

export interface ICurrencyMeta {
	code: TCurrencyCode;
	name: string;
	symbol: string;
	decimals: number;
}

export interface IExchangeRateItem {
	id: string;
	baseCode: TCurrencyCode;
	quoteCode: TCurrencyCode;
	rate: number;
	effectiveDate: string;
	source: string;
}

export interface IExchangeRateSummary {
	pairKey: string;
	baseCode: TCurrencyCode;
	quoteCode: TCurrencyCode;
	activeRate: IExchangeRateItem;
	changePercent: number | null;
}

export interface IApiExchangeRate {
	id: string;
	userId: string;
	baseCode: TCurrencyCode;
	quoteCode: TCurrencyCode;
	rate: string;
	effectiveDate: string;
	createdAt: string;
}

export interface IApiCurrency {
	code: TCurrencyCode;
	name: string;
	symbol: string;
	decimals: number;
}
