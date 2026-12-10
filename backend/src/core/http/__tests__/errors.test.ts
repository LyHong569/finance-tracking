import { Hono } from "hono";
import { requestId } from "hono/request-id";
import z from "zod";

import { expect, test } from "bun:test";
import { errorHandler } from "../error-handler";
import { AppError } from "../errors";
import { validate } from "../validate";

const app = new Hono<IAppEnv>()
	.use(requestId())
	.onError(errorHandler)
	.get("/gone", () => {
		throw new AppError("TRANSACTION_NOT_FOUND");
	})
	.get("/crash", () => {
		throw new Error("db password leaked in message");
	})
	.get("/v", validate("query", z.object({ n: z.coerce.number() })), (c) =>
		c.json(c.req.valid("query")),
	);

test("AppError returns its status, code and the request id", async () => {
	const res = await app.request("/gone");
	const { error } = await res.json();

	expect(res.status).toBe(404);
	expect(error.code).toBe("TRANSACTION_NOT_FOUND");
	expect(error.requestId).toBe(res.headers.get("X-Request-Id"));
});

test("validation failures share the same error shape", async () => {
	const bad = await app.request("/v?n=x");
	expect(bad.status).toBe(400);
	const body = await bad.json();
	expect(body.error.code).toBe("VALIDATION_FAILED");
	expect(body.error.details).toEqual([
		{ field: "n", message: expect.any(String) },
	]);

	expect((await app.request("/v?n=2")).status).toBe(200);
});

test("unknown errors return a generic 500 without leaking the message", async () => {
	const res = await app.request("/crash");
	const { error } = await res.json();

	expect(res.status).toBe(500);
	expect(error).toMatchObject({
		code: "INTERNAL",
		message: "Internal Server Error",
	});
});
