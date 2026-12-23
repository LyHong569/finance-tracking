import { Link } from "@tanstack/react-router";
import type React from "react";

import { Button } from "@/components/ui/button";

interface OverviewSectionCardProps {
	title: string;
	actionLabel?: string;
	actionTo?: string;
	onActionClick?: () => void;
	children: React.ReactNode;
}

export const OverviewSectionCard: React.FC<OverviewSectionCardProps> = ({
	title,
	actionLabel,
	actionTo,
	onActionClick,
	children,
}) => {
	return (
		<div className="space-y-4 rounded-xl border border-border bg-card p-6">
			<div className="flex items-center justify-between gap-2">
				<h4>{title}</h4>

				{actionLabel &&
					(actionTo ? (
						<Link
							to={actionTo}
							className="font-medium text-primary text-sm hover:underline"
						>
							{actionLabel}
						</Link>
					) : onActionClick ? (
						<Button
							onClick={onActionClick}
							variant="link"
							className="h-auto px-0 text-primary text-sm"
						>
							{actionLabel}
						</Button>
					) : (
						<span className="font-medium text-neutral text-sm">
							{actionLabel}
						</span>
					))}
			</div>

			{children}
		</div>
	);
};
