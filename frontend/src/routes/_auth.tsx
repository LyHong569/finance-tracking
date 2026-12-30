import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AuthLayout } from "@/components/molecules/auth-layout";
import { ROUTES } from "@/configs/routes";
import { getSession } from "@/modules/auth/session";

export const Route = createFileRoute("/_auth")({
	beforeLoad: async () => {
		const session = await getSession();
		if (session) {
			throw redirect({ to: ROUTES.OVERVIEW });
		}
	},
	component: AuthLayoutRoute,
});

function AuthLayoutRoute() {
	return (
		<AuthLayout>
			<Outlet />
		</AuthLayout>
	);
}
