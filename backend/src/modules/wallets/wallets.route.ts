import { Hono } from "hono";

import { created, ok } from "@/core/http/response";
import { validate } from "@/core/http/validate";
import { idParamSchema } from "@/core/schemas/query";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import {
	createWalletSchema,
	listWalletsQuerySchema,
	updateWalletSchema,
} from "./wallets.schema";
import { walletService } from "./wallets.service";

export const walletRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", validate("query", listWalletsQuerySchema), async (c) =>
		ok(c, await walletService.list(c.var.user.id, c.req.valid("query"))),
	)
	.get("/:id", validate("param", idParamSchema), async (c) =>
		ok(c, await walletService.getById(c.var.user.id, c.req.valid("param").id)),
	)
	.post("/", validate("json", createWalletSchema), async (c) =>
		created(c, await walletService.create(c.var.user.id, c.req.valid("json"))),
	)
	.patch(
		"/:id",
		validate("param", idParamSchema),
		validate("json", updateWalletSchema),
		async (c) =>
			ok(
				c,
				await walletService.update(
					c.var.user.id,
					c.req.valid("param").id,
					c.req.valid("json"),
				),
			),
	)
	.delete("/:id", validate("param", idParamSchema), async (c) => {
		await walletService.remove(c.var.user.id, c.req.valid("param").id);
		return c.body(null, 204);
	});
