import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import type { TRecordStatus } from "@/types/interface";
import { getErrorMessage } from "@/utils/errors";
import { formatCurrencyAmount } from "@/utils/format-currency-amount";

import { WALLET_TYPE_CONFIG } from "../constants";
import type { IApiWallet, IWalletItem, IWalletTypeFilter } from "../interface";
import { useGetWalletList } from "./use-get-wallet-list";
import { useSaveWallet } from "./use-save-wallet";
import type { WalletFormOutput } from "./use-wallet-form";

export const mapApiWallet = (wallet: IApiWallet): IWalletItem => {
	const balance = Number(wallet.balance);
	const openingBalance = Number(wallet.openingBalance);
	return {
		id: wallet.id,
		title: wallet.name,
		description: wallet.provider || WALLET_TYPE_CONFIG[wallet.type].label,
		type: wallet.type,
		currencyCode: wallet.currency,
		provider: wallet.provider,
		openingBalance,
		balance,
		liveBalance: formatCurrencyAmount(balance, wallet.currency),
		status: wallet.isArchived ? "archived" : "active",
	};
};

export const useWallet = () => {
	const [selectedType, setSelectedType] = useState<IWalletTypeFilter>("all");
	const [selectedStatus, setSelectedStatus] = useState<TRecordStatus>("active");

	const walletsQuery = useGetWalletList({ includeArchived: true });
	const saveWalletMutation = useSaveWallet();

	useEffect(() => {
		if (walletsQuery.error) {
			toast.error(
				getErrorMessage(walletsQuery.error, "Failed to load wallets"),
			);
		}
	}, [walletsQuery.error]);

	const wallets = useMemo(
		() => (walletsQuery.data ?? []).map(mapApiWallet),
		[walletsQuery.data],
	);

	const statusCounts = useMemo(
		() =>
			wallets.reduce<Record<TRecordStatus, number>>(
				(counts, wallet) => {
					counts[wallet.status] += 1;
					return counts;
				},
				{ active: 0, archived: 0 },
			),
		[wallets],
	);

	const filteredWallets = useMemo(
		() =>
			wallets.filter((wallet) => {
				const matchesType =
					selectedType === "all" || wallet.type === selectedType;
				const matchesStatus = wallet.status === selectedStatus;
				return matchesType && matchesStatus;
			}),
		[wallets, selectedType, selectedStatus],
	);

	const createWallet = useCallback(
		async (values: WalletFormOutput) => {
			try {
				const created = await saveWalletMutation.mutateAsync({
					body: {
						name: values.name,
						type: values.type,
						currency: values.currency,
						openingBalance: String(values.openingBalance),
						...(values.provider ? { provider: values.provider } : {}),
					},
				});
				toast.success(`${created.name} created`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to create wallet"));
				return false;
			}
		},
		[saveWalletMutation],
	);

	const updateWallet = useCallback(
		async (id: string, values: WalletFormOutput) => {
			try {
				const updated = await saveWalletMutation.mutateAsync({
					id,
					body: {
						name: values.name,
						type: values.type,
						openingBalance: String(values.openingBalance),
						...(values.provider !== undefined
							? { provider: values.provider }
							: {}),
					},
				});
				toast.success(`${updated.name} updated`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update wallet"));
				return false;
			}
		},
		[saveWalletMutation],
	);

	const persistArchiveStatus = useCallback(
		async (id: string, nextStatus: TRecordStatus) => {
			try {
				await saveWalletMutation.mutateAsync({
					id,
					body: { isArchived: nextStatus === "archived" },
				});
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update wallet status"));
				return false;
			}
		},
		[saveWalletMutation],
	);

	const toggleArchiveWallet = useCallback(
		async (wallet: IWalletItem) => {
			const previousStatus = wallet.status;
			const nextStatus: TRecordStatus =
				previousStatus === "active" ? "archived" : "active";

			const ok = await persistArchiveStatus(wallet.id, nextStatus);
			if (!ok) return;

			const actionLabel = nextStatus === "archived" ? "archived" : "restored";
			toast.success(`${wallet.title} ${actionLabel}`, {
				action: {
					label: "Undo",
					onClick: () => {
						void persistArchiveStatus(wallet.id, previousStatus);
					},
				},
			});
		},
		[persistArchiveStatus],
	);

	return {
		wallets,
		isLoading: walletsQuery.isLoading,
		selectedType,
		selectedStatus,
		statusCounts,
		filteredWallets,
		setSelectedType,
		setSelectedStatus,
		createWallet,
		updateWallet,
		toggleArchiveWallet,
		refetch: walletsQuery.refetch,
	};
};
