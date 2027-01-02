import { createFileRoute } from "@tanstack/react-router";

import { isSafeRedirect } from "@/modules/auth/session";
import SignupPage from "@/pages/auth/signup-page";

export interface ISignupSearch {
	redirect?: string;
}

export const Route = createFileRoute("/_auth/signup")({
	validateSearch: (search: Record<string, unknown>): ISignupSearch => ({
		redirect: isSafeRedirect(search.redirect) ? search.redirect : undefined,
	}),
	component: SignupPage,
});
