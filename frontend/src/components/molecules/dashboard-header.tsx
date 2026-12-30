import { IconLogout, IconUser } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import type React from "react";
import { useState } from "react";

import { ROUTES } from "@/configs/routes";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { getInitials } from "@/modules/profile/constants";

import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { SidebarTrigger } from "../ui/sidebar";

interface DashboardHeaderProps {
	title?: string;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
	title = "Overview",
}) => {
	const [open, setOpen] = useState(false);
	const { user, handleLogout } = useAuth();

	return (
		<header className="sticky top-0 z-10 flex h-16 items-center justify-between border-border border-b bg-white px-4 shadow-[0px_8px_15px_-10px_rgba(0,0,0,0.1)] backdrop-blur-md md:px-6">
			<div className="flex items-center gap-3">
				<SidebarTrigger />
				<h4 className="font-semibold text-foreground text-lg">{title}</h4>
			</div>
			<div className="flex items-center gap-2">
				<Popover open={open} onOpenChange={setOpen}>
					<PopoverTrigger
						render={
							<Button
								type="button"
								size="icon"
								aria-label="Account menu"
								className="size-9 overflow-hidden rounded-full bg-primary font-semibold text-white text-xs shadow-primary/20 shadow-sm hover:bg-primary/90"
							>
								{user?.image ? (
									<img
										src={user.image}
										alt={user.name}
										className="size-full object-cover"
									/>
								) : user?.name ? (
									getInitials(user.name)
								) : (
									<IconUser stroke={2} className="size-5" />
								)}
							</Button>
						}
					/>
					<PopoverContent align="end" className="w-56 gap-1 p-1.5">
						{user && (
							<div className="mb-1 border-border border-b px-2.5 py-2">
								<p className="truncate font-medium text-foreground text-sm">
									{user.name}
								</p>
								<p className="truncate text-neutral text-xs">{user.email}</p>
							</div>
						)}
						<Link
							to={ROUTES.PROFILES}
							onClick={() => setOpen(false)}
							className="flex items-center gap-2 rounded-md px-2.5 py-2 text-foreground text-sm transition-colors hover:bg-muted"
						>
							<IconUser stroke={1.75} className="size-4 text-neutral" />
							<span>Profile</span>
						</Link>
						<button
							type="button"
							onClick={() => {
								setOpen(false);
								void handleLogout();
							}}
							className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left text-destructive text-sm transition-colors hover:bg-destructive/10"
						>
							<IconLogout stroke={1.75} className="size-4" />
							<span>Log out</span>
						</button>
					</PopoverContent>
				</Popover>
			</div>
		</header>
	);
};
