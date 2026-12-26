import { createFileRoute } from "@tanstack/react-router";

import LoginPage from "@/pages/auth/login-page";
import BudgetPage from "@/pages/budget-page";

export const Route = createFileRoute("/budgets")({
	// component: BudgetPage,
	component: LoginPage,
});
