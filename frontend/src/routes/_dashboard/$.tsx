import { createFileRoute, notFound } from "@tanstack/react-router";

export const Route = createFileRoute("/_dashboard/$")({
	beforeLoad: () => {
		throw notFound();
	},
});
