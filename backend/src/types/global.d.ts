import type { RequestIdVariables } from "hono/request-id";

import type { auth } from "@/lib/auth";

declare global {
	interface IAuthUserSession {
		Variables: {
			user: typeof auth.$Infer.Session.user;
			session: typeof auth.$Infer.Session.session;
		};
	}

	// root app env: user is only set on routes behind authMiddleware
	interface IAppEnv {
		Variables: RequestIdVariables &
			Partial<IAuthUserSession["Variables"]>;
	}
}
