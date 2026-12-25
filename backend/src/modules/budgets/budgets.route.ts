import { Hono } from "hono";

import { created, ok, okPaginated } from "@/core/http/response";
import { validate } from "@/core/http/validate";
import { idParamSchema } from "@/core/schemas/query";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import {
	budgetHistoryQuerySchema,
	createBudgetSchema,
	listBudgetsQuerySchema,
	updateBudgetSchema,
} from "./budgets.schema";
import { budgetService } from "./budgets.service";

export const budgetRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", validate("query", listBudgetsQuerySchema), async (c) =>
		okPaginated(
			c,
			await budgetService.list(c.var.user.id, c.req.valid("query")),
		),
	)
	.get(
		"/:id/history",
		validate("param", idParamSchema),
		validate("query", budgetHistoryQuerySchema),
		async (c) =>
			ok(
				c,
				await budgetService.getHistory(
					c.var.user.id,
					c.req.valid("param").id,
					c.req.valid("query"),
				),
			),
	)
	.get("/:id", validate("param", idParamSchema), async (c) =>
		ok(c, await budgetService.getById(c.var.user.id, c.req.valid("param").id)),
	)
	.post("/", validate("json", createBudgetSchema), async (c) =>
		created(c, await budgetService.create(c.var.user.id, c.req.valid("json"))),
	)
	.patch(
		"/:id",
		validate("param", idParamSchema),
		validate("json", updateBudgetSchema),
		async (c) =>
			ok(
				c,
				await budgetService.update(
					c.var.user.id,
					c.req.valid("param").id,
					c.req.valid("json"),
				),
			),
	)
	.delete("/:id", validate("param", idParamSchema), async (c) => {
		await budgetService.remove(c.var.user.id, c.req.valid("param").id);
		return c.body(null, 204);
	});
