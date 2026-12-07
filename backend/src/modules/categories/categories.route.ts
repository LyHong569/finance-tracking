import { Hono } from "hono";

import { validate } from "@/core/http/validate";
import { idParamSchema } from "@/core/schemas/query";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import {
	createCategorySchema,
	listCategoriesQuerySchema,
	updateCategorySchema,
} from "./categories.schema";
import { categoryService } from "./categories.service";

export const categoryRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", validate("query", listCategoriesQuerySchema), async (c) =>
		c.json(await categoryService.list(c.var.user.id, c.req.valid("query"))),
	)
	.get("/:id", validate("param", idParamSchema), async (c) =>
		c.json(await categoryService.getById(c.var.user.id, c.req.valid("param").id)),
	)
	.post("/", validate("json", createCategorySchema), async (c) =>
		c.json(await categoryService.create(c.var.user.id, c.req.valid("json")), 201),
	)
	.patch(
		"/:id",
		validate("param", idParamSchema),
		validate("json", updateCategorySchema),
		async (c) =>
			c.json(
				await categoryService.update(
					c.var.user.id,
					c.req.valid("param").id,
					c.req.valid("json"),
				),
			),
	)
	.delete("/:id", validate("param", idParamSchema), async (c) => {
		await categoryService.remove(c.var.user.id, c.req.valid("param").id);
		return c.body(null, 204);
	});
