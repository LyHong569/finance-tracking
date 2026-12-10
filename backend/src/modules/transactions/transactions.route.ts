import { Hono } from "hono";

import { created, ok, okPaginated } from "@/core/http/response";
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
		okPaginated(
			c,
			await transactionService.list(c.var.user.id, c.req.valid("query")),
		),
	)
	.get("/:id", validate("param", idParamSchema), async (c) =>
		ok(
			c,
			await transactionService.getById(c.var.user.id, c.req.valid("param").id),
		),
	)
	.post("/", validate("json", createTransactionSchema), async (c) =>
		created(
			c,
			await transactionService.create(c.var.user.id, c.req.valid("json")),
		),
	)
	.patch(
		"/:id",
		validate("param", idParamSchema),
		validate("json", updateTransactionSchema),
		async (c) =>
			ok(
				c,
				await transactionService.update(
					c.var.user.id,
					c.req.valid("param").id,
					c.req.valid("json"),
				),
			),
	)
	.delete("/:id", validate("param", idParamSchema), async (c) => {
		await transactionService.remove(c.var.user.id, c.req.valid("param").id);
		return c.body(null, 204);
	});
