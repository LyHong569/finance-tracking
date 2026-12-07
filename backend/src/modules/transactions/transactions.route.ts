import { Hono } from "hono";

import { validate } from "@/core/http/validate";
import { idParamSchema } from "@/core/schemas/query";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import {
	createTransactionSchema,
	listTransactionsQuerySchema,
	updateTransactionSchema,
} from "./transactions.schema";
import { transactionService } from "./transactions.service";

export const transactionRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", validate("query", listTransactionsQuerySchema), async (c) =>
		c.json(
			await transactionService.list(c.get("user").id, c.req.valid("query")),
		),
	)
	.get("/:id", validate("param", idParamSchema), async (c) =>
		c.json(
			await transactionService.getById(
				c.get("user").id,
				c.req.valid("param").id,
			),
		),
	)
	.post("/", validate("json", createTransactionSchema), async (c) =>
		c.json(
			await transactionService.create(c.get("user").id, c.req.valid("json")),
			201,
		),
	)
	.patch(
		"/:id",
		validate("param", idParamSchema),
		validate("json", updateTransactionSchema),
		async (c) =>
			c.json(
				await transactionService.update(
					c.get("user").id,
					c.req.valid("param").id,
					c.req.valid("json"),
				),
			),
	)
	.delete("/:id", validate("param", idParamSchema), async (c) => {
		await transactionService.remove(c.get("user").id, c.req.valid("param").id);
		return c.body(null, 204);
	});
