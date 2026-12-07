import { createMiddleware } from "hono/factory";

import { AppError } from "@/core/http/errors";
import { auth } from "@/lib/auth";

export const authMiddleware = createMiddleware<IAuthUserSession>(
	async (c, next) => {
		const session = await auth.api.getSession({ headers: c.req.raw.headers });

		if (!session) {
			throw new AppError("UNAUTHORIZED");
		}

		c.set("user", session.user);
		c.set("session", session.session);
		return next();
	},
);
