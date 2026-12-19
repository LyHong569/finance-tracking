import { createFileRoute } from "@tanstack/react-router";

import CategoryPage from "@/pages/category";

export const Route = createFileRoute("/categories")({
	component: CategoryPage,
});
