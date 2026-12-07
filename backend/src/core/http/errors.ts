import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export const ERRORS = {
	// common
	VALIDATION_FAILED: { status: 400, message: "Validation failed" },
	INTERNAL: { status: 500, message: "Internal Server Error" },

	// auth
	UNAUTHORIZED: { status: 401, message: "Unauthorized" },

	// transactions
	TRANSACTION_NOT_FOUND: { status: 404, message: "Transaction not found" },
	TRANSACTION_FIELD_NOT_ALLOWED: {
		status: 400,
		message: "Field not allowed for this transaction type",
	},
	WALLET_NOT_FOUND: { status: 400, message: "Wallet not found" },
	INVALID_CATEGORY: { status: 400, message: "Invalid category" },
	INVALID_WALLET: { status: 400, message: "Invalid wallet" },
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
