import { Hono } from "hono";
import { cors } from "hono/cors";
import { requestId } from "hono/request-id";

import { env } from "@/config/env";
import { errorHandler } from "@/core/http/error-handler";
import { requestLogger } from "@/core/http/request-logger";
import { authRoutes } from "@/modules/auth/auth.route";
import { transactionRoutes } from "@/modules/transactions/transactions.route";

// kept apart from index.ts so tests can call app.request() without starting a server
export const app = new Hono<IAppEnv>()
	.use(requestId(), requestLogger)
	.use(
		"/api/*",
		cors({
			origin: [env.FRONTEND_URL, env.BASE_URL],
			allowHeaders: ["Content-Type", "Authorization"],
			allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
			exposeHeaders: ["Content-Length", "X-Request-Id"],
			maxAge: 600,
			credentials: true,
		}),
	)
	.onError(errorHandler)
	.get("/", (c) => c.text("Hello Hono!"))
	.route("/api/auth", authRoutes)
	.route("/api/transactions", transactionRoutes);
