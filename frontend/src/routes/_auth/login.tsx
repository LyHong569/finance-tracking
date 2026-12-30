import { createFileRoute } from "@tanstack/react-router";

import { isSafeRedirect } from "@/modules/auth/session";
import LoginPage from "@/pages/auth/login-page";

export interface ILoginSearch {
	redirect?: string;
}

export const Route = createFileRoute("/_auth/login")({
	validateSearch: (search: Record<string, unknown>): ILoginSearch => ({
		redirect: isSafeRedirect(search.redirect) ? search.redirect : undefined,
	}),
	component: LoginPage,
});
