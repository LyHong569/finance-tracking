import { createFileRoute } from "@tanstack/react-router";

import TransactionPage from "@/pages/transaction-page";

export const Route = createFileRoute("/_dashboard/transactions")({
	component: TransactionPage,
});
