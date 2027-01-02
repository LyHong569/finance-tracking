import { IconArrowLeft, IconCompassOff, IconHome } from "@tabler/icons-react";
import { Link, useRouter } from "@tanstack/react-router";

import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/configs/routes";
import { cn } from "@/lib/utils";

interface NotFoundPageProps {
	fullScreen?: boolean;
}

export default function NotFoundPage({
	fullScreen = false,
}: NotFoundPageProps) {
	const router = useRouter();

	return (
		<div
			className={cn(
				"flex items-center justify-center p-4",
				fullScreen ? "min-h-screen bg-background" : "min-h-[calc(100vh-8rem)]",
			)}
		>
			<div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
				<div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
					<IconCompassOff stroke={1.75} className="size-7" />
				</div>

				<div className="space-y-2">
					<p className="font-semibold text-primary text-xs uppercase tracking-widest">
						Error 404
					</p>
					<h2 className="font-bold text-2xl text-foreground">Page not found</h2>
					<p className="text-neutral text-sm">
						The page you&apos;re looking for doesn&apos;t exist or may have been
						moved.
					</p>
				</div>

				<div className="flex flex-col justify-center gap-2 sm:flex-row">
					<Button
						type="button"
						variant="outline"
						onClick={() => router.history.back()}
					>
						<IconArrowLeft stroke={1.75} />
						Go back
					</Button>
					<Link to={ROUTES.OVERVIEW} className={buttonVariants()}>
						<IconHome stroke={1.75} />
						Back to Overview
					</Link>
				</div>
			</div>
		</div>
	);
}
