import { createFileRoute } from "@tanstack/react-router";

import ExchangeRatePage from "@/pages/exchange-rate-page";

export const Route = createFileRoute("/_dashboard/exchange-rates")({
	component: ExchangeRatePage,
});
