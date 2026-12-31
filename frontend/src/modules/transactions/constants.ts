import { TRANSACTION_TYPES } from "@/configs/data";
import type {
	ITransactionType,
	ITransactionTypeFilter,
} from "@/modules/transactions/interface";

export const TRANSACTION_TYPE_LABELS: Record<ITransactionType, string> = {
	expense: "Expense",
	income: "Income",
	transfer: "Transfer",
};

export const TRANSACTION_TYPE_OPTIONS = TRANSACTION_TYPES.map((type) => ({
	value: type,
	label: TRANSACTION_TYPE_LABELS[type],
}));

export const TRANSACTION_TYPE_FILTERS: {
	value: ITransactionTypeFilter;
	label: string;
}[] = [{ value: "all", label: "All Types" }, ...TRANSACTION_TYPE_OPTIONS];

export const TRANSACTION_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
