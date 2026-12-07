import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";

import { AppError, ERRORS } from "./errors";

// shapes the response only; requestLogger logs the error
export const errorHandler: ErrorHandler<IAppEnv> = (err, c) => {
	const requestId = c.var.requestId;

	if (err instanceof AppError) {
		const { code, message, details } = err;
		return c.json({ error: { code, message, details, requestId } }, err.status);
	}

	// hono's own errors, e.g. malformed JSON body
	if (err instanceof HTTPException) {
		return c.json(
			{ error: { code: "HTTP_ERROR", message: err.message, requestId } },
			err.status,
		);
	}

	return c.json(
		{ error: { code: "INTERNAL", message: ERRORS.INTERNAL.message, requestId } },
		500,
	);
};
