import type { FileRoutesByTo } from "@/routeTree.gen";

type AppRoute = keyof FileRoutesByTo;

export const ROUTES = {
	OVERVIEW: "/",
	TRANSACTIONS: "/transactions",
	// BUDGETS: "/budgets",
	// EXCHANGE_RATES: "/exchange_rates",
	CATEGORIES: "/categories",
	// WALLETS: "/wallets",
	// SETTINGS: "/settings",
} as const satisfies Record<string, AppRoute>;
