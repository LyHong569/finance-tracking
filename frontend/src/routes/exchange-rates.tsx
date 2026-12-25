import { createFileRoute } from "@tanstack/react-router";

import ExchangeRatePage from "@/pages/exchange-rate-page";

export const Route = createFileRoute("/exchange-rates")({
	component: ExchangeRatePage,
});
