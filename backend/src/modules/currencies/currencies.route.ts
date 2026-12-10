import { Hono } from "hono";

import { ok } from "@/core/http/response";
import { authMiddleware } from "@/modules/auth/auth.middleware";

import { currencyService } from "./currencies.service";

export const currencyRoutes = new Hono<IAuthUserSession>()
	.use(authMiddleware)
	.get("/", async (c) => ok(c, await currencyService.list()));
