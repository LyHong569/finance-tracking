import type {
	CATEGORY_TYPES,
	CURRENCY_CODES,
	RECORD_STATUSES,
} from "@/configs/data";

export type TRecordStatus = (typeof RECORD_STATUSES)[number];

export type TCategoryType = (typeof CATEGORY_TYPES)[number];

export type TCurrencyCode = (typeof CURRENCY_CODES)[number];
