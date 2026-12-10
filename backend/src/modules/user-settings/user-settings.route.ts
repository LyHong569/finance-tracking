import { Hono } from "hono";

import { ok } from "@/core/http/response";
import { validate } from "@/core/http/validate";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import { updateUserSettingsSchema } from "./user-settings.schema";
import { userSettingsService } from "./user-settings.service";

export const userSettingsRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", async (c) => ok(c, await userSettingsService.get(c.var.user.id)))
	.patch("/", validate("json", updateUserSettingsSchema), async (c) =>
		ok(c, await userSettingsService.update(c.var.user.id, c.req.valid("json"))),
	);
