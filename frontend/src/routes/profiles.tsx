import { createFileRoute } from "@tanstack/react-router";

import ProfilePage from "@/pages/profile-page";

export const Route = createFileRoute("/profiles")({
	component: ProfilePage,
});
