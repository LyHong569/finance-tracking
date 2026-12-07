import { Hono } from "hono";
import { cors } from "hono/cors";
import { requestId } from "hono/request-id";

import { env } from "@/config/env";
import { errorHandler } from "@/core/http/error-handler";
import { requestLogger } from "@/core/http/request-logger";
import { authRoutes } from "@/modules/auth/auth.route";
import { budgetRoutes } from "@/modules/budgets/budgets.route";
import { categoryRoutes } from "@/modules/categories/categories.route";
import { currencyRoutes } from "@/modules/currencies/currencies.route";
import { exchangeRateRoutes } from "@/modules/exchange-rates/exchange-rates.route";
import { transactionRoutes } from "@/modules/transactions/transactions.route";
import { userSettingsRoutes } from "@/modules/user-settings/user-settings.route";
import { walletRoutes } from "@/modules/wallets/wallets.route";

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
	.route("/api/transactions", transactionRoutes)
	.route("/api/budgets", budgetRoutes)
	.route("/api/categories", categoryRoutes)
	.route("/api/wallets", walletRoutes)
	.route("/api/currencies", currencyRoutes)
	.route("/api/exchange-rates", exchangeRateRoutes)
	.route("/api/user-settings", userSettingsRoutes);
