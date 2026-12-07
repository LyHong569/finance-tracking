import { Hono } from "hono";

import { authMiddleware } from "@/modules/auth/auth.middleware";

import { currencyService } from "./currencies.service";

export const currencyRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", async (c) => c.json(await currencyService.list()));
