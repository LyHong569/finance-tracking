import { IconWallet } from "@tabler/icons-react";
import { Link, useLocation } from "@tanstack/react-router";

import { ROUTES } from "@/configs/routes";

import { Button } from "../ui/button";

export const AuthLayout: React.FC<React.PropsWithChildren> = ({ children }) => {
	return (
		<main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
			<AuthHeader />
			<div className="flex h-full w-full flex-1 items-center justify-center">
				<div className="w-full max-w-md">{children}</div>
			</div>
			<AuthFooter />
		</main>
	);
};

const AuthHeader: React.FC = () => {
	const { pathname } = useLocation();
	const isSignupPage = pathname === ROUTES.SIGNUP;

	return (
		<div className="container flex w-full items-center justify-between">
			<div className="flex items-center gap-x-3">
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

			<div className="space-x-1">
				<span className="text-neutral text-xs">
					{isSignupPage ? "Already have an account?" : "New here?"}
				</span>
				<Link
					to={isSignupPage ? ROUTES.LOGIN : ROUTES.SIGNUP}
					className="font-medium text-primary text-xs underline-offset-4 hover:underline"
				>
					{isSignupPage ? "Sign in" : "Create new account"}
				</Link>
			</div>
		</div>
	);
};

const AuthFooter: React.FC = () => {
	return (
		<div className="container flex w-full items-center gap-5">
			<span className="flex-1 text-neutral text-xs">
				© 2026 RielFlow · Personal Multi-Currency Finance
			</span>
			<Button variant="link" className="px-0 text-neutral text-sm">
				Privacy
			</Button>
			<Button variant="link" className="px-0 text-neutral text-sm">
				Security
			</Button>
		</div>
	);
};
