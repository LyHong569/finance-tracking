import { IconPlus, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "@/components/ui/drawer";
import { RECORD_STATUS_FILTERS } from "@/configs/data";
import { useIsMobile } from "@/hooks/use-mobile";
import type { TRecordStatus } from "@/types/interface";

import { WALLET_TYPE_FILTERS } from "../constants";
import type { IWalletTypeFilter } from "../interface";
import { WalletForm } from "./wallet-form";

interface IWalletFilterSectionProps {
	selectedType: IWalletTypeFilter;
	onTypeChange: (type: IWalletTypeFilter) => void;
	selectedStatus: TRecordStatus;
	onStatusChange: (status: TRecordStatus) => void;
	statusCounts: Record<TRecordStatus, number>;
	onAddWallet: () => void;
}

const getFilterButtonClassName = (isSelected: boolean) =>
	cn(
		"h-9 px-3 text-xs transition-colors",
		isSelected
			? "bg-secondary font-medium text-white hover:bg-secondary/90"
			: "bg-background text-neutral hover:text-foreground",
	);

export const WalletFilterSection: React.FC<IWalletFilterSectionProps> = (
	props,
) => {
	const {
		selectedType,
		onTypeChange,
		selectedStatus,
		onStatusChange,
		statusCounts,
		onAddWallet,
	} = props;
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);
	const isMobile = useIsMobile();
	const swipeDirection = isMobile ? "down" : "right";

	return (
		<div className="rounded-xl border border-border bg-card p-4">
			<div className="flex flex-wrap items-center gap-3">
				<ButtonGroup className="h-9 flex-1">
					{WALLET_TYPE_FILTERS.map(({ value, label }) => {
						const isSelected = selectedType === value;
						return (
							<Button
								key={value}
								type="button"
								size="sm"
								variant={isSelected ? "default" : "outline"}
								onClick={() => onTypeChange(value)}
								className={getFilterButtonClassName(isSelected)}
							>
								{label}
							</Button>
						);
					})}
				</ButtonGroup>

				<ButtonGroup className="h-9">
					{RECORD_STATUS_FILTERS.map(({ value, label }) => {
						const isSelected = selectedStatus === value;
						return (
							<Button
								key={value}
								type="button"
								size="sm"
								variant={isSelected ? "default" : "outline"}
								onClick={() => onStatusChange(value)}
								className={getFilterButtonClassName(isSelected)}
							>
								{label} ({statusCounts[value]})
							</Button>
						);
					})}
				</ButtonGroup>

				<Drawer
					open={isDrawerOpen}
					onOpenChange={setIsDrawerOpen}
					showSwipeHandle={isMobile}
					swipeDirection={swipeDirection}
				>
					<DrawerTrigger
						render={
							<Button
								type="button"
								size="sm"
								variant="outline"
								className="h-9 bg-background px-3 text-neutral text-xs transition-colors hover:text-foreground"
							>
								<IconPlus />
								Add Wallet
							</Button>
						}
					/>

					<DrawerContent className="overflow-hidden">
						<DrawerHeader>
							<div>
								<DrawerTitle>New Wallet</DrawerTitle>
								<DrawerDescription>
									Record new wallet to store initial balance
								</DrawerDescription>
							</div>
							<DrawerClose
								render={
									<Button
										variant="ghost"
										size="icon"
										className="size-8 rounded-full text-neutral hover:text-foreground"
									/>
								}
							>
								<IconX className="size-4" />
								<span className="sr-only">Close</span>
							</DrawerClose>
						</DrawerHeader>

						<WalletForm
							onSubmit={onAddWallet}
							onCancel={() => setIsDrawerOpen(false)}
						/>
					</DrawerContent>
				</Drawer>
			</div>
		</div>
	);
};
