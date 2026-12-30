import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import type { TRecordStatus } from "@/types/interface";
import { getErrorMessage } from "@/utils/errors";
import { formatCurrencyAmount } from "@/utils/format-currency-amount";

import { WALLET_TYPE_CONFIG } from "../constants";
import type { IApiWallet, IWalletItem, IWalletTypeFilter } from "../interface";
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
	const [wallets, setWallets] = useState<IWalletItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [selectedType, setSelectedType] = useState<IWalletTypeFilter>("all");
	const [selectedStatus, setSelectedStatus] = useState<TRecordStatus>("active");

	const fetchWallets = useCallback(async (signal?: AbortSignal) => {
		setIsLoading(true);
		try {
			const rows = await api.get<IApiWallet[]>(
				"/api/wallets",
				{ includeArchived: true },
				signal,
			);
			setWallets(rows.map(mapApiWallet));
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError") return;
			toast.error(getErrorMessage(error, "Failed to load wallets"));
		} finally {
			if (!signal?.aborted) setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		const controller = new AbortController();
		void fetchWallets(controller.signal);
		return () => controller.abort();
	}, [fetchWallets]);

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

	const createWallet = useCallback(async (values: WalletFormOutput) => {
		try {
			const created = await api.post<IApiWallet>("/api/wallets", {
				name: values.name,
				type: values.type,
				currency: values.currency,
				openingBalance: String(values.openingBalance),
				...(values.provider ? { provider: values.provider } : {}),
			});
			const item = mapApiWallet(created);
			setWallets((prev) =>
				[...prev, item].sort((a, b) => a.title.localeCompare(b.title)),
			);
			toast.success(`${item.title} created`);
			return true;
		} catch (error) {
			toast.error(getErrorMessage(error, "Failed to create wallet"));
			return false;
		}
	}, []);

	const updateWallet = useCallback(
		async (id: string, values: WalletFormOutput) => {
			try {
				const updated = await api.patch<IApiWallet>(`/api/wallets/${id}`, {
					name: values.name,
					type: values.type,
					openingBalance: String(values.openingBalance),
					...(values.provider !== undefined
						? { provider: values.provider }
						: {}),
				});
				const item = mapApiWallet(updated);
				setWallets((prev) => prev.map((w) => (w.id === id ? item : w)));
				toast.success(`${item.title} updated`);
				return true;
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to update wallet"));
				return false;
			}
		},
		[],
	);

	const persistArchiveStatus = useCallback(
		async (
			id: string,
			nextStatus: TRecordStatus,
			revertStatus: TRecordStatus,
		) => {
			setWallets((prev) =>
				prev.map((w) => (w.id === id ? { ...w, status: nextStatus } : w)),
			);
			try {
				const updated = await api.patch<IApiWallet>(`/api/wallets/${id}`, {
					isArchived: nextStatus === "archived",
				});
				const item = mapApiWallet(updated);
				setWallets((prev) => prev.map((w) => (w.id === id ? item : w)));
				return true;
			} catch (error) {
				setWallets((prev) =>
					prev.map((w) => (w.id === id ? { ...w, status: revertStatus } : w)),
				);
				toast.error(getErrorMessage(error, "Failed to update wallet status"));
				return false;
			}
		},
		[],
	);

	const toggleArchiveWallet = useCallback(
		async (wallet: IWalletItem) => {
			const previousStatus = wallet.status;
			const nextStatus: TRecordStatus =
				previousStatus === "active" ? "archived" : "active";

			const ok = await persistArchiveStatus(
				wallet.id,
				nextStatus,
				previousStatus,
			);
			if (!ok) return;

			const actionLabel = nextStatus === "archived" ? "archived" : "restored";
			toast.success(`${wallet.title} ${actionLabel}`, {
				action: {
					label: "Undo",
					onClick: () => {
						void persistArchiveStatus(wallet.id, previousStatus, nextStatus);
					},
				},
			});
		},
		[persistArchiveStatus],
	);

	return {
		wallets,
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
		refetch: fetchWallets,
	};
};
