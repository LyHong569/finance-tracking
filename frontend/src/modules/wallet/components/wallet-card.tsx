import { cn } from "cn";
import type React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { WALLET_TYPE_CONFIG } from "../constants";
import type { IWalletType } from "../interface";

export interface IWalletCardProps {
	type: IWalletType;
	title: string;
	description: string;
	currencyCode: string;
	liveBalance: string;
	isArchived?: boolean;
	onViewLedger: () => void;
	onEdit: () => void;
	onArchive: () => void;
}

export const WalletCard: React.FC<IWalletCardProps> = ({
	currencyCode,
	description,
	isArchived = false,
	liveBalance,
	onArchive,
	onEdit,
	onViewLedger,
	title,
	type,
}) => {
	const {
		badgeClassName,
		icon: Icon,
		iconBgClassName,
		iconClassName,
		label,
	} = WALLET_TYPE_CONFIG[type];

	return (
		<div className="space-y-4 rounded-xl border border-border bg-card p-5">
			<div className="flex items-center gap-3">
				<div className={cn("shrink-0 rounded-md p-2", iconBgClassName)}>
					<Icon className={cn("size-5", iconClassName)} />
				</div>
				<div className="min-w-0 flex-1">
					<h3 className="truncate tracking-tight">{title}</h3>
					<span className="block truncate text-neutral text-sm">
						{description}
					</span>
				</div>
				<Badge className={badgeClassName}>{label}</Badge>
			</div>

			<div className="space-y-1">
				<div className="flex items-center justify-between text-neutral text-xs">
					<span>Live balance</span>
					<span className="font-medium text-primary">{currencyCode}</span>
				</div>
				<h4 className="tabular-nums">{liveBalance}</h4>
			</div>

			<hr className="border-border" />

			<div className="flex gap-x-3">
				<div className="flex-1">
					<Button
						type="button"
						onClick={onViewLedger}
						variant="link"
						className="h-auto px-0 text-primary text-sm"
					>
						View Ledger
					</Button>
				</div>

				<Button
					type="button"
					onClick={onEdit}
					variant="link"
					className="h-auto px-0 text-neutral text-sm"
				>
					Edit
				</Button>
				<Button
					type="button"
					onClick={onArchive}
					variant="link"
					className="h-auto px-0 text-neutral text-sm"
				>
					{isArchived ? "Unarchive" : "Archive"}
				</Button>
			</div>
		</div>
	);
};
