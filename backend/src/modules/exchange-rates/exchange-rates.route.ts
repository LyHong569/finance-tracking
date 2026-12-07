import { Hono } from "hono";

import { validate } from "@/core/http/validate";
import { idParamSchema } from "@/core/schemas/query";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import {
	createExchangeRateSchema,
	listExchangeRatesQuerySchema,
	resolveExchangeRateQuerySchema,
	updateExchangeRateSchema,
} from "./exchange-rates.schema";
import { exchangeRateService } from "./exchange-rates.service";

export const exchangeRateRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", validate("query", listExchangeRatesQuerySchema), async (c) =>
		c.json(await exchangeRateService.list(c.var.user.id, c.req.valid("query"))),
	)
	.get("/rate", validate("query", resolveExchangeRateQuerySchema), async (c) =>
		c.json(await exchangeRateService.resolve(c.var.user.id, c.req.valid("query"))),
	)
	.get("/:id", validate("param", idParamSchema), async (c) =>
		c.json(
			await exchangeRateService.getById(c.var.user.id, c.req.valid("param").id),
		),
	)
	.post("/", validate("json", createExchangeRateSchema), async (c) =>
		c.json(
			await exchangeRateService.create(c.var.user.id, c.req.valid("json")),
			201,
		),
	)
	.patch(
		"/:id",
		validate("param", idParamSchema),
		validate("json", updateExchangeRateSchema),
		async (c) =>
			c.json(
				await exchangeRateService.update(
					c.var.user.id,
					c.req.valid("param").id,
					c.req.valid("json"),
				),
			),
	)
	.delete("/:id", validate("param", idParamSchema), async (c) => {
		await exchangeRateService.remove(c.var.user.id, c.req.valid("param").id);
		return c.body(null, 204);
	});
