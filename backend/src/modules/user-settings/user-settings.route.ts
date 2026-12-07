import { Hono } from "hono";

import { validate } from "@/core/http/validate";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import { updateUserSettingsSchema } from "./user-settings.schema";
import { userSettingsService } from "./user-settings.service";

export const userSettingsRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", async (c) => c.json(await userSettingsService.get(c.var.user.id)))
	.patch("/", validate("json", updateUserSettingsSchema), async (c) =>
		c.json(await userSettingsService.update(c.var.user.id, c.req.valid("json"))),
	);
