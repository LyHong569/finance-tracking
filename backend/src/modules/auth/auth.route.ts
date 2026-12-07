import { Hono } from "hono";

import { auth } from "@/lib/auth";

// better-auth reads the full URL, so it still sees its /api/auth base path
export const authRoutes = new Hono().on(["POST", "GET"], "/*", (c) =>
	auth.handler(c.req.raw),
);
