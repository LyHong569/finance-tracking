import { createRouter as createTanStackRouter } from "@tanstack/react-router";

import { ROUTES } from "@/configs/routes";
import { setUnauthorizedHandler } from "@/lib/api";
import { clearCachedSession } from "@/modules/auth/session";
import ErrorPage from "@/pages/error-page";
import NotFoundPage from "@/pages/not-found-page";

import { routeTree } from "./routeTree.gen";

export function getRouter() {
	const router = createTanStackRouter({
		routeTree,
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0,
		defaultErrorComponent: ErrorPage,
		defaultNotFoundComponent: () => <NotFoundPage />,
	});

	setUnauthorizedHandler(() => {
		clearCachedSession();
		const currentPath = router.state.location.pathname;
		if (currentPath !== ROUTES.LOGIN) {
			router.navigate({
				to: ROUTES.LOGIN,
				search: { redirect: router.state.location.href },
			});
		}
	});

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
