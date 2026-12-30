import type {
	BUDGET_PERIODS,
	CATEGORY_TYPES,
	CURRENCY_CODES,
	RECORD_STATUSES,
} from "@/configs/data";

export type TRecordStatus = (typeof RECORD_STATUSES)[number];

export type TCategoryType = (typeof CATEGORY_TYPES)[number];

export type TCurrencyCode = (typeof CURRENCY_CODES)[number];

export type TBudgetPeriod = (typeof BUDGET_PERIODS)[number];

export interface IApiPaginationMeta {
	page: number;
	limit: number;
	total: number;
	totalPages: number;
}

export interface IApiPaginatedResponse<T> {
	data: T[];
	meta: IApiPaginationMeta;
}
