import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { DashboardLayout } from "@/components/molecules/dashboard-layout";
import { ROUTES } from "@/configs/routes";
import { getSession } from "@/modules/auth/session";

export const Route = createFileRoute("/_dashboard")({
	beforeLoad: async ({ location }) => {
		const session = await getSession();
		if (!session) {
			throw redirect({
				to: ROUTES.LOGIN,
				search: { redirect: location.href },
			});
		}
		return { session };
	},
	component: DashboardLayoutRoute,
});

function DashboardLayoutRoute() {
	return (
		<DashboardLayout>
			<Outlet />
		</DashboardLayout>
	);
}
