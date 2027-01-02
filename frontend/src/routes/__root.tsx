import { TanStackDevtools } from "@tanstack/react-devtools";
import { QueryClientProvider } from "@tanstack/react-query";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";

import "../styles.css";

import { Toaster } from "@/components/ui/sonner";
import { queryClient } from "@/lib/query-client";
import ErrorPage from "@/pages/error-page";
import NotFoundPage from "@/pages/not-found-page";

export const Route = createRootRoute({
	component: RootComponent,
	notFoundComponent: () => <NotFoundPage fullScreen />,
	errorComponent: (props) => <ErrorPage {...props} fullScreen />,
});

function RootComponent() {
	return (
		<QueryClientProvider client={queryClient}>
			<Outlet />
			<TanStackDevtools
				config={{
					position: "bottom-right",
				}}
				plugins={[
					{
						name: "TanStack Router",
						render: <TanStackRouterDevtoolsPanel />,
					},
				]}
			/>
			<Toaster />
		</QueryClientProvider>
	);
}
