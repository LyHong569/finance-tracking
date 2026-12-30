import { createFileRoute } from "@tanstack/react-router";

import ProfilePage from "@/pages/profile-page";

export const Route = createFileRoute("/_dashboard/profiles")({
	component: ProfilePage,
});
