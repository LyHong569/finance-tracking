import { Hono } from "hono";
import { cors } from "hono/cors";

import { env } from "@/config/env";
import { authRoute } from "@/modules/auth/auth.routes";

const app = new Hono();

app.use(
	"/api/*",
	cors({
		origin: [env.FRONTEND_URL, env.BASE_URL],
		allowHeaders: ["Content-Type", "Authorization"],
		allowMethods: ["POST", "GET", "OPTIONS"],
		exposeHeaders: ["Content-Length"],
		maxAge: 600,
		credentials: true,
	}),
);

app.get("/", (c) => {
	return c.text("Hello Hono!");
});

app.route("/api", authRoute);

export default {
	port: env.PORT,
	fetch: app.fetch,
};
