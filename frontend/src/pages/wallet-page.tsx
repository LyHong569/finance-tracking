import { IconHome, IconPlus, type TablerIcon } from "@tabler/icons-react";
import { cn } from "cn";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

export default function WalletPage() {
	const [selectedType, onTypeChange] = useState<
		"all" | "bank" | "eWallet" | "cash" | "card"
	>("all");

	return (
		<div className="space-x-5">
			<div className="rounded-xl border border-border bg-card p-4">
				<div className="flex gap-3">
					<ButtonGroup className="h-9 flex-1">
						{(["all", "bank", "eWallet", "cash", "card"] as const).map(
							(type) => (
								<Button
									key={type}
									type="button"
									size="sm"
									variant={selectedType === type ? "default" : "outline"}
									onClick={() => onTypeChange(type)}
									className={cn(
										"h-9 px-3 text-xs capitalize transition-colors",
										selectedType === type
											? "bg-secondary font-medium text-white hover:bg-secondary/90"
											: "bg-background text-neutral hover:text-foreground",
									)}
								>
									{type === "all" ? "All Types" : type}
								</Button>
							),
						)}
					</ButtonGroup>

					<ButtonGroup className="h-9">
						{(["active", "archived"] as const).map((type) => (
							<Button
								key={type}
								type="button"
								size="sm"
								variant={false ? "default" : "outline"}
								onClick={() => {}}
								className={cn(
									"h-9 px-3 text-xs capitalize transition-colors",
									"bg-background text-neutral hover:text-foreground",
								)}
							>
								{type} (2)
							</Button>
						))}
					</ButtonGroup>
					<Button
						type="button"
						size="sm"
						variant="outline"
						onClick={() => {}}
						className={cn(
							"h-9 px-3 text-xs capitalize transition-colors",
							"bg-background text-neutral hover:text-foreground",
						)}
					>
						<IconPlus />
						Add Wallet
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-3"></div>
		</div>
	);
}

interface WalletCardProps {
	icon: TablerIcon;
	title: string;
	description: string;
	badgeLabel: string;
	liveBalance: string;
	className: string;
	onViewLedger: () => void;
	onEdit: () => void;
	onArchived: () => void;
}

const WalletCard: React.FC<WalletCardProps> = (props) => {
	const {
		badgeLabel,
		className,
		description,
		icon,
		liveBalance,
		onArchived,
		onEdit,
		onViewLedger,
		title,
	} = props;
	return (
		<div className="border border-border bg-card p-5">
			<div className="flex">
				<div className="rounded-md bg-secondary p-3">
					<IconHome className="text-primary" />
				</div>
				<div>
					<h3>{title}</h3>
					<span>{description}</span>
				</div>
			</div>
		</div>
	);
};
