import type { auth } from "@/lib/auth";

declare global {
	interface IAuthUserSession {
		Variables: {
			user: typeof auth.$Infer.Session.user;
			session: typeof auth.$Infer.Session.session;
		};
	}
}
