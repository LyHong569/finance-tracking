import { Hono } from "hono";
import { requestId } from "hono/request-id";

import { logger } from "@/core/logger";

import { expect, spyOn, test } from "bun:test";
import { AppError } from "../errors";
import { requestLogger } from "../request-logger";

test("logs one line per request, level by status, with error info", async () => {
	const warn = spyOn(logger, "warn").mockImplementation(() => {});
	const error = spyOn(logger, "error").mockImplementation(() => {});

	const app = new Hono<IAppEnv>()
		.use(requestId(), requestLogger)
		.onError((err, c) => c.json({}, err instanceof AppError ? err.status : 500))
		.get("/gone", () => {
			throw new AppError("TRANSACTION_NOT_FOUND");
		})
		.get("/crash", () => {
			throw new Error("boom");
		});

	const res = await app.request("/gone");
	expect(res.headers.get("X-Request-Id")).toBeTruthy();
	expect(warn.mock.calls[0]?.[0]).toBe("GET /gone 404");
	expect(warn.mock.calls[0]?.[1]).toMatchObject({
		code: "TRANSACTION_NOT_FOUND",
	});

	await app.request("/crash");
	expect(error.mock.calls[0]?.[0]).toBe("GET /crash 500");
	expect((error.mock.calls[0]?.[1] as { err: Error }).err.message).toBe("boom");
});
