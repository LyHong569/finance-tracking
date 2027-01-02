import { IconAlertTriangle, IconHome, IconRefresh } from "@tabler/icons-react";
import {
	type ErrorComponentProps,
	Link,
	useRouter,
} from "@tanstack/react-router";

import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/configs/routes";
import { cn } from "@/lib/utils";

interface ErrorPageProps extends ErrorComponentProps {
	fullScreen?: boolean;
}

export default function ErrorPage({
	error,
	reset,
	fullScreen = false,
}: ErrorPageProps) {
	const router = useRouter();
	const errorMessage =
		error instanceof Error && error.message ? error.message : null;

	const handleRetry = () => {
		reset();
		void router.invalidate();
	};

	return (
		<div
			className={cn(
				"flex items-center justify-center p-4",
				fullScreen ? "min-h-screen bg-background" : "min-h-[calc(100vh-8rem)]",
			)}
		>
			<div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
				<div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
					<IconAlertTriangle stroke={1.75} className="size-7" />
				</div>

				<div className="space-y-2">
					<p className="font-semibold text-destructive text-xs uppercase tracking-widest">
						Unexpected Error
					</p>
					<h2 className="font-bold text-2xl text-foreground">
						Something went wrong
					</h2>
					<p className="text-neutral text-sm">
						An unexpected error occurred while loading this page. Please try
						again or return to the overview.
					</p>
				</div>

				{errorMessage && (
					<div
						role="alert"
						className="break-words rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-left font-mono text-destructive text-xs"
					>
						{errorMessage}
					</div>
				)}

				<div className="flex flex-col justify-center gap-2 sm:flex-row">
					<Button type="button" onClick={handleRetry}>
						<IconRefresh stroke={1.75} />
						Try again
					</Button>
					{fullScreen ? (
						<a
							href={ROUTES.OVERVIEW}
							className={buttonVariants({ variant: "outline" })}
						>
							<IconHome stroke={1.75} />
							Back to Overview
						</a>
					) : (
						<Link
							to={ROUTES.OVERVIEW}
							className={buttonVariants({ variant: "outline" })}
						>
							<IconHome stroke={1.75} />
							Back to Overview
						</Link>
					)}
				</div>
			</div>
		</div>
	);
}
