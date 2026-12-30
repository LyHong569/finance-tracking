import { IconX } from "@tabler/icons-react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/configs/routes";
import { useIsMobile } from "@/hooks/use-mobile";
import { WalletCard } from "@/modules/wallet/components/wallet-card";
import { WalletFilterSection } from "@/modules/wallet/components/wallet-filter-section";
import { WalletForm } from "@/modules/wallet/components/wallet-form";
import { useWallet } from "@/modules/wallet/hooks/use-wallet";
import type {
	WalletFormInput,
	WalletFormOutput,
} from "@/modules/wallet/hooks/use-wallet-form";
import type { IWalletItem } from "@/modules/wallet/interface";

type TWalletDrawerState =
	| { mode: "create" }
	| { mode: "edit"; wallet: IWalletItem }
	| null;

export default function WalletPage() {
	const navigate = useNavigate();
	const isMobile = useIsMobile();
	const swipeDirection = isMobile ? "down" : "right";
	const [drawerState, setDrawerState] = useState<TWalletDrawerState>(null);

	const {
		isLoading,
		selectedType,
		selectedStatus,
		statusCounts,
		filteredWallets,
		setSelectedType,
		setSelectedStatus,
		createWallet,
		updateWallet,
		toggleArchiveWallet,
	} = useWallet();

	const handleFormSubmit = async (values: WalletFormOutput) => {
		if (!drawerState) return;
		const ok =
			drawerState.mode === "edit"
				? await updateWallet(drawerState.wallet.id, values)
				: await createWallet(values);
		if (ok) setDrawerState(null);
	};

	const isEditing = drawerState?.mode === "edit";
	const formDefaultValues: Partial<WalletFormInput> | undefined =
		drawerState?.mode === "edit"
			? {
					name: drawerState.wallet.title,
					type: drawerState.wallet.type,
					currency: drawerState.wallet.currencyCode,
					provider: drawerState.wallet.provider ?? "",
					openingBalance: drawerState.wallet.openingBalance,
				}
			: undefined;

	return (
		<div className="space-y-5">
			<WalletFilterSection
				selectedType={selectedType}
				onTypeChange={setSelectedType}
				selectedStatus={selectedStatus}
				onStatusChange={setSelectedStatus}
				statusCounts={statusCounts}
				onAddWallet={() => setDrawerState({ mode: "create" })}
			/>

			{isLoading ? (
				<div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
					<Skeleton className="h-48 rounded-xl" />
					<Skeleton className="h-48 rounded-xl" />
					<Skeleton className="h-48 rounded-xl" />
				</div>
			) : filteredWallets.length > 0 ? (
				<div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
					{filteredWallets.map((wallet) => (
						<WalletCard
							key={wallet.id}
							type={wallet.type}
							title={wallet.title}
							description={wallet.description}
							currencyCode={wallet.currencyCode}
							liveBalance={wallet.liveBalance}
							isArchived={wallet.status === "archived"}
							onViewLedger={() => navigate({ to: ROUTES.TRANSACTIONS })}
							onEdit={() => setDrawerState({ mode: "edit", wallet })}
							onArchive={() => {
								void toggleArchiveWallet(wallet);
							}}
						/>
					))}
				</div>
			) : (
				<div className="rounded-xl border border-border bg-card p-10 text-center">
					<p className="text-neutral text-sm">
						No {selectedStatus} wallets found.
					</p>
				</div>
			)}

			<Drawer
				open={drawerState !== null}
				onOpenChange={(open) => {
					if (!open) setDrawerState(null);
				}}
				showSwipeHandle={isMobile}
				swipeDirection={swipeDirection}
			>
				<DrawerContent className="overflow-hidden">
					<DrawerHeader>
						<div>
							<DrawerTitle>
								{isEditing ? "Edit Wallet" : "New Wallet"}
							</DrawerTitle>
							<DrawerDescription>
								{isEditing
									? "Update wallet name, type, provider, or opening balance."
									: "Add an account to track balances and transactions."}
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

					{drawerState && (
						<WalletForm
							key={
								drawerState.mode === "edit"
									? drawerState.wallet.id
									: "create-wallet"
							}
							defaultValues={formDefaultValues}
							isEditing={isEditing}
							submitLabel={isEditing ? "Save Changes" : "Create Wallet"}
							onSubmit={handleFormSubmit}
							onCancel={() => setDrawerState(null)}
						/>
					)}
				</DrawerContent>
			</Drawer>
		</div>
	);
}
