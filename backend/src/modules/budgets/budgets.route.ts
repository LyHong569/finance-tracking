import { Hono } from "hono";

import { validate } from "@/core/http/validate";
import { idParamSchema } from "@/core/schemas/query";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import {
	createBudgetSchema,
	listBudgetsQuerySchema,
	updateBudgetSchema,
} from "./budgets.schema";
import { budgetService } from "./budgets.service";

export const budgetRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", validate("query", listBudgetsQuerySchema), async (c) =>
		c.json(await budgetService.list(c.var.user.id, c.req.valid("query"))),
	)
	.get("/:id", validate("param", idParamSchema), async (c) =>
		c.json(await budgetService.getById(c.var.user.id, c.req.valid("param").id)),
	)
	.post("/", validate("json", createBudgetSchema), async (c) =>
		c.json(await budgetService.create(c.var.user.id, c.req.valid("json")), 201),
	)
	.patch(
		"/:id",
		validate("param", idParamSchema),
		validate("json", updateBudgetSchema),
		async (c) =>
			c.json(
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
