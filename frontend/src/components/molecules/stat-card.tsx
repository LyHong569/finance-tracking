import type { Icon as TablerIcon } from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";

export interface StatCardProps {
	label: string;
	value: string;
	description: string;
	icon: TablerIcon;
	isUpTrending: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
	label,
	value,
	description,
	icon: Icon,
	isUpTrending = true,
}) => {
	return (
		<div className="space-y-1 rounded-xl border border-border bg-card p-6">
			<div className="mb-1 flex items-center justify-between">
				<span className="font-medium text-neutral text-xs tracking-wider">
					{label}
				</span>
				<Icon
					className={cn("size-5", isUpTrending ? "text-primary" : "text-error")}
				/>
			</div>
			<h5 className="m-0 font-medium text-2xl text-foreground">{value}</h5>
			<span
				className={cn(
					"font-light text-xs uppercase tracking-wider",
					isUpTrending ? "text-primary" : "text-error",
				)}
			>
				{description}
			</span>
		</div>
	);
};
