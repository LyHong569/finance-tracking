import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import type { TRecordStatus } from "@/types/interface";

import { WALLETS } from "../constants";
import type { IWalletItem, IWalletTypeFilter } from "../interface";

interface IUseWalletOptions {
	initialData?: IWalletItem[];
}

export const useWallet = (options: IUseWalletOptions = {}) => {
	const { initialData = WALLETS } = options;

	const [wallets, setWallets] = useState<IWalletItem[]>(initialData);
	const [selectedType, setSelectedType] = useState<IWalletTypeFilter>("all");
	const [selectedStatus, setSelectedStatus] = useState<TRecordStatus>("active");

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

	const setWalletStatus = useCallback((id: string, status: TRecordStatus) => {
		setWallets((prev) =>
			prev.map((wallet) => (wallet.id === id ? { ...wallet, status } : wallet)),
		);
	}, []);

	const toggleArchiveWallet = useCallback(
		(wallet: IWalletItem) => {
			const previousStatus = wallet.status;
			const nextStatus: TRecordStatus =
				previousStatus === "active" ? "archived" : "active";

			setWalletStatus(wallet.id, nextStatus);

			const actionLabel = nextStatus === "archived" ? "archived" : "restored";
			toast.success(`${wallet.title} ${actionLabel}`, {
				action: {
					label: "Undo",
					onClick: () => setWalletStatus(wallet.id, previousStatus),
				},
			});
		},
		[setWalletStatus],
	);

	return {
		wallets,
		selectedType,
		selectedStatus,
		statusCounts,
		filteredWallets,
		setSelectedType,
		setSelectedStatus,
		toggleArchiveWallet,
	};
};
