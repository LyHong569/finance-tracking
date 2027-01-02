import type { FileRouteTypes } from "@/routeTree.gen";

export type AppRoute = FileRouteTypes["to"];

export const ROUTES = {
	LOGIN: "/login",
	SIGNUP: "/signup",
	OVERVIEW: "/",
	TRANSACTIONS: "/transactions",
	BUDGETS: "/budgets",
	WALLETS: "/wallets",
	CATEGORIES: "/categories",
	EXCHANGE_RATES: "/exchange-rates",
	PROFILES: "/profiles",
} as const satisfies Record<string, AppRoute>;
