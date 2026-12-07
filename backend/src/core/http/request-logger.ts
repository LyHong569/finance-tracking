import { createMiddleware } from "hono/factory";

import { logger } from "@/core/logger";

import { AppError } from "./errors";

export const requestLogger = createMiddleware<IAppEnv>(async (c, next) => {
	const start = performance.now();
	await next();

	const { status } = c.res;
	const err = c.error;
	const level = status >= 500 ? "error" : status >= 400 ? "warn" : "info";

	logger[level](`${c.req.method} ${c.req.path} ${status}`, {
		requestId: c.var.requestId,
		userId: c.var.user?.id,
		ms: Math.round(performance.now() - start),
		...(err instanceof AppError
			? { code: err.code, details: err.details }
			: err && { err }),
	});
});
