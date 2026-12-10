import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";

import { AppError, ERRORS } from "./errors";

const isUniqueViolation = (err: Error) =>
	[err, err.cause].some(
		(e) => (e as { code?: string } | undefined)?.code === "23505",
	);

export const errorHandler: ErrorHandler<IAppEnv> = (err, c) => {
	const requestId = c.var.requestId;

	if (err instanceof AppError) {
		const { code, message, details } = err;
		return c.json({ error: { code, message, details, requestId } }, err.status);
	}

	if (isUniqueViolation(err)) {
		const { message } = ERRORS.CONFLICT;
		return c.json({ error: { code: "CONFLICT", message, requestId } }, 409);
	}

	if (err instanceof HTTPException) {
		return c.json(
			{ error: { code: "HTTP_ERROR", message: err.message, requestId } },
			err.status,
		);
	}

	return c.json(
		{
			error: { code: "INTERNAL", message: ERRORS.INTERNAL.message, requestId },
		},
		500,
	);
};
