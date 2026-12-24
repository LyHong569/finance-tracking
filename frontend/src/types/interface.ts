import type { CATEGORY_TYPES, RECORD_STATUSES } from "@/configs/data";

export type TRecordStatus = (typeof RECORD_STATUSES)[number];

export type TCategoryType = (typeof CATEGORY_TYPES)[number];
