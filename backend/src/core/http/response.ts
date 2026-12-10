import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export const ok = <T>(
	c: Context,
	data: T,
	status: ContentfulStatusCode = 200,
) => c.json({ data }, status);

export const created = <T>(c: Context, data: T) => ok(c, data, 201);

export const okPaginated = <T, M>(c: Context, result: { data: T[]; meta: M }) =>
	c.json(result, 200);
