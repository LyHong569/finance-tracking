import {
	IconLayoutDashboard,
	IconLogout,
	IconMoneybag,
	IconPigMoney,
	IconReceipt2,
	IconStack2,
	IconUser,
	IconWallet,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarInset,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
	SidebarRail,
	useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { type AppRoute, ROUTES } from "@/configs/routes";
import { cn } from "@/lib/utils";
import { useAuth } from "@/modules/auth/hooks/use-auth";

import { DashboardHeader } from "./dashboard-header";

interface NavItem {
	label: string;
	to: AppRoute;
	icon: React.ComponentType<{ className?: string; stroke?: number }>;
}

const mainNavItems: NavItem[] = [
	{ label: "Overview", to: ROUTES.OVERVIEW, icon: IconLayoutDashboard },
	{ label: "Transactions", to: ROUTES.TRANSACTIONS, icon: IconReceipt2 },
	{ label: "Budgets", to: ROUTES.BUDGETS, icon: IconPigMoney },
];

const generalNavItems: NavItem[] = [
	{ label: "Wallets", to: ROUTES.WALLETS, icon: IconWallet },
	{ label: "Categories", to: ROUTES.CATEGORIES, icon: IconStack2 },
	{ label: "Exchange Rates", to: ROUTES.EXCHANGE_RATES, icon: IconMoneybag },
];

const settingNavItems: NavItem[] = [
	{ label: "Profiles", to: ROUTES.PROFILES, icon: IconUser },
];

export const DashboardLayout: React.FC<React.PropsWithChildren> = ({
	children,
}) => {
	const { handleLogout } = useAuth();

	return (
		<TooltipProvider>
			<SidebarProvider>
				<Sidebar
					collapsible="icon"
					className="border-border border-r shadow-[8px_0px_15px_-10px_rgba(0,0,0,0.1)]"
				>
					<SidebarHeader className="bg-white p-4">
						<div className="flex items-center gap-x-3 group-data-[collapsible=icon]:justify-center">
							<div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white shadow-primary/20 shadow-sm">
								<IconWallet stroke={2} className="size-6" />
							</div>
							<div className="flex flex-col group-data-[collapsible=icon]:hidden">
								<h3 className="truncate font-semibold text-base text-foreground leading-tight">
									Finance Tracking
								</h3>
								<span className="truncate font-medium text-neutral text-xs">
									Wealth Core
								</span>
							</div>
						</div>
					</SidebarHeader>

					<SidebarContent className="bg-white px-2 group-data-[collapsible=icon]:px-0">
						<SidebarGroup className="group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-1">
							<SidebarGroupLabel className="font-semibold text-neutral/70 text-xs uppercase tracking-wider group-data-[collapsible=icon]:hidden">
								Main Menu
							</SidebarGroupLabel>
							<SidebarGroupContent>
								<SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
									{mainNavItems.map((item) => (
										<MenuItem key={item.to} item={item} />
									))}
								</SidebarMenu>
							</SidebarGroupContent>
						</SidebarGroup>

						<SidebarGroup className="group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-1">
							<SidebarGroupLabel className="font-semibold text-neutral/70 text-xs uppercase tracking-wider group-data-[collapsible=icon]:hidden">
								General
							</SidebarGroupLabel>
							<SidebarGroupContent>
								<SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
									{generalNavItems.map((item) => (
										<MenuItem key={item.to} item={item} />
									))}
								</SidebarMenu>
							</SidebarGroupContent>
						</SidebarGroup>

						<SidebarGroup className="group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-1">
							<SidebarGroupLabel className="font-semibold text-neutral/70 text-xs uppercase tracking-wider group-data-[collapsible=icon]:hidden">
								Setting
							</SidebarGroupLabel>
							<SidebarGroupContent>
								<SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
									{settingNavItems.map((item) => (
										<MenuItem key={item.to} item={item} />
									))}
								</SidebarMenu>
							</SidebarGroupContent>
						</SidebarGroup>
					</SidebarContent>

					<SidebarFooter className="border-border border-t bg-white p-2 group-data-[collapsible=icon]:items-center">
						<SidebarMenu className="group-data-[collapsible=icon]:items-center">
							<SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
								<SidebarMenuButton
									tooltip="Log out"
									onClick={handleLogout}
									className={cn(
										"h-10 cursor-pointer rounded-xl px-3 py-2.5 text-neutral transition-colors hover:bg-destructive/10 hover:text-destructive active:bg-destructive/10 active:text-destructive",
										"group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:p-0!",
									)}
								>
									<IconLogout
										stroke={1.5}
										className="size-5! shrink-0 group-data-[collapsible=icon]:size-4"
									/>
									<span className="text-sm group-data-[collapsible=icon]:hidden">
										Log out
									</span>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarFooter>

					<SidebarRail />
				</Sidebar>

				<SidebarInset>
					<DashboardHeader />
					<div className="flex-1 overflow-y-auto bg-background p-4 md:p-6">
						<div className="mx-auto w-full">{children}</div>
					</div>
				</SidebarInset>
			</SidebarProvider>
		</TooltipProvider>
	);
};

const MenuItem: React.FC<{ item: NavItem }> = ({ item }) => {
	const Icon = item.icon;
	const { isMobile, setOpenMobile } = useSidebar();

	return (
		<SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
			<Link
				to={item.to}
				activeOptions={{ exact: item.to === ROUTES.OVERVIEW }}
				onClick={() => {
					if (isMobile) {
						setOpenMobile(false);
					}
				}}
				className="w-full group-data-[collapsible=icon]:w-auto"
			>
				{({ isActive }) => (
					<SidebarMenuButton
						tooltip={item.label}
						className={cn(
							"h-10 rounded-xl px-3 py-2.5 text-neutral transition-none",
							"group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:p-0!",
							isActive
								? "bg-secondary! font-medium text-white! shadow-sm hover:bg-secondary/90! hover:text-white! active:bg-secondary/90! active:text-white!"
								: "hover:bg-sidebar-accent hover:text-foreground active:bg-sidebar-accent",
						)}
					>
						<Icon
							stroke={1.5}
							className="size-5! shrink-0 group-data-[collapsible=icon]:size-4"
						/>
						<span className="text-sm group-data-[collapsible=icon]:hidden">
							{item.label}
						</span>
					</SidebarMenuButton>
				)}
			</Link>
		</SidebarMenuItem>
	);
};
