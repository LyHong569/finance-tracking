import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export const ERRORS = {
	VALIDATION_FAILED: { status: 400, message: "Validation failed" },
	INTERNAL: { status: 500, message: "Internal Server Error" },
	CONFLICT: { status: 409, message: "Already exists" },

	UNAUTHORIZED: { status: 401, message: "Unauthorized" },

	TRANSACTION_NOT_FOUND: { status: 404, message: "Transaction not found" },
	TRANSACTION_FIELD_NOT_ALLOWED: {
		status: 400,
		message: "Field not allowed for this transaction type",
	},
	INVALID_CATEGORY: { status: 400, message: "Invalid category" },
	INVALID_WALLET: { status: 400, message: "Invalid wallet" },

	WALLET_NOT_FOUND: { status: 404, message: "Wallet not found" },

	CATEGORY_NOT_FOUND: { status: 404, message: "Category not found" },
	INVALID_PARENT_CATEGORY: { status: 400, message: "Invalid parent category" },
	CATEGORY_HAS_CHILDREN: {
		status: 409,
		message: "Delete or move its subcategories first",
	},

	BASE_CURRENCY_LOCKED: {
		status: 409,
		message: "Base currency can't change once transactions exist",
	},

	EXCHANGE_RATE_NOT_FOUND: { status: 404, message: "Exchange rate not found" },
	EXCHANGE_RATE_REQUIRED: {
		status: 400,
		message: "No exchange rate found; send exchangeRate or add a rate first",
	},

	BUDGET_NOT_FOUND: { status: 404, message: "Budget not found" },
	INVALID_DATE_RANGE: { status: 400, message: "Invalid date range" },
} as const satisfies Record<
	string,
	{ status: ContentfulStatusCode; message: string }
>;

export type ErrorCode = keyof typeof ERRORS;

export class AppError extends HTTPException {
	constructor(
		readonly code: ErrorCode,
		readonly details?: unknown,
		options?: { cause?: unknown },
	) {
		super(ERRORS[code].status, { message: ERRORS[code].message, ...options });
	}
}
