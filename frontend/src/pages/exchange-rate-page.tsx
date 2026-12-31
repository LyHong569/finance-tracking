import { IconPlus, IconTrash, IconX } from "@tabler/icons-react";
import { useState } from "react";

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogMedia,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { ExchangeRateCard } from "@/modules/exchange-rate/components/exchange-rate-card";
import { ExchangeRateConverter } from "@/modules/exchange-rate/components/exchange-rate-converter";
import { ExchangeRateForm } from "@/modules/exchange-rate/components/exchange-rate-form";
import { ExchangeRateTable } from "@/modules/exchange-rate/components/exchange-rate-table";
import { useExchangeRate } from "@/modules/exchange-rate/hooks/use-exchange-rate";
import type {
	ExchangeRateFormInput,
	ExchangeRateFormOutput,
} from "@/modules/exchange-rate/hooks/use-exchange-rate-form";
import type { IExchangeRateItem } from "@/modules/exchange-rate/interface";

type TExchangeRateDrawerState =
	| { mode: "create" }
	| { mode: "edit"; rate: IExchangeRateItem }
	| null;

export default function ExchangeRatePage() {
	const isMobile = useIsMobile();
	const swipeDirection = isMobile ? "down" : "right";

	const [drawerState, setDrawerState] =
		useState<TExchangeRateDrawerState>(null);
	const [deletingRate, setDeletingRate] = useState<IExchangeRateItem | null>(
		null,
	);

	const {
		rates,
		isDeleting,
		pairSummaries,
		activeRateIds,
		getActiveRate,
		createRate,
		updateRate,
		deleteRate,
	} = useExchangeRate();

	const handleOpenCreate = () => {
		setDrawerState({ mode: "create" });
	};

	const handleOpenEdit = (rate: IExchangeRateItem) => {
		setDrawerState({ mode: "edit", rate });
	};

	const handleCloseDrawer = () => {
		setDrawerState(null);
	};

	const handleFormSubmit = async (values: ExchangeRateFormOutput) => {
		if (!drawerState) return;

		const ok =
			drawerState.mode === "edit"
				? await updateRate(drawerState.rate.id, values)
				: await createRate(values);
		if (ok) setDrawerState(null);
	};

	const isEditing = drawerState?.mode === "edit";
	const formDefaultValues: Partial<ExchangeRateFormInput> | undefined =
		drawerState?.mode === "edit"
			? {
					baseCode: drawerState.rate.baseCode,
					quoteCode: drawerState.rate.quoteCode,
					rate: drawerState.rate.rate,
					effectiveDate: drawerState.rate.effectiveDate,
				}
			: undefined;

	return (
		<div className="space-y-5">
			<section className="grid grid-cols-1 gap-5 lg:grid-cols-7">
				{pairSummaries.map((summary) => (
					<ExchangeRateCard
						key={summary.pairKey}
						summary={summary}
						className="lg:col-span-2"
					/>
				))}

				<ExchangeRateConverter
					getActiveRate={getActiveRate}
					className="lg:col-span-3"
				/>
			</section>

			<section className="space-y-3">
				<div className="flex items-center justify-between">
					<h3>Rate History</h3>
					<Button type="button" onClick={handleOpenCreate}>
						<IconPlus />
						Add Rate
					</Button>
				</div>

				<div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
					<ExchangeRateTable
						rates={rates}
						activeRateIds={activeRateIds}
						onEdit={handleOpenEdit}
						onDelete={(rate) => setDeletingRate(rate)}
					/>
				</div>
			</section>

			<Drawer
				open={drawerState !== null}
				onOpenChange={(open) => {
					if (!open) handleCloseDrawer();
				}}
				showSwipeHandle={isMobile}
				swipeDirection={swipeDirection}
			>
				<DrawerContent className="overflow-hidden">
					<DrawerHeader>
						<div>
							<DrawerTitle>
								{isEditing ? "Edit Exchange Rate" : "New Exchange Rate"}
							</DrawerTitle>
							<DrawerDescription>
								{isEditing
									? "Update the conversion rate or effective date."
									: "Set an exchange rate for converting multi-currency transactions."}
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
						<ExchangeRateForm
							key={
								drawerState.mode === "edit"
									? drawerState.rate.id
									: "create-rate"
							}
							defaultValues={formDefaultValues}
							isEditing={isEditing}
							submitLabel={isEditing ? "Save Changes" : "Add Rate"}
							onSubmit={handleFormSubmit}
							onCancel={handleCloseDrawer}
						/>
					)}
				</DrawerContent>
			</Drawer>

			<AlertDialog
				open={Boolean(deletingRate)}
				onOpenChange={(open) => {
					if (!open && !isDeleting) setDeletingRate(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogMedia className="bg-destructive/10 text-destructive">
							<IconTrash className="size-5" />
						</AlertDialogMedia>
						<AlertDialogTitle>Delete exchange rate?</AlertDialogTitle>
						<AlertDialogDescription>
							{deletingRate && (
								<>
									This will permanently remove the{" "}
									<span className="font-medium text-foreground">
										{deletingRate.baseCode} / {deletingRate.quoteCode}
									</span>{" "}
									rate from {deletingRate.effectiveDate}.
								</>
							)}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
						<AlertDialogAction
							variant="destructive"
							disabled={isDeleting}
							onClick={async () => {
								if (!deletingRate) return;
								await deleteRate(deletingRate);
								setDeletingRate(null);
							}}
						>
							{isDeleting ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
