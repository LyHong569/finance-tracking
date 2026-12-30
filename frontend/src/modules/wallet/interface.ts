import type { TablerIcon } from "@tabler/icons-react";

import type { WALLET_TYPES } from "@/configs/data";
import type { TCurrencyCode, TRecordStatus } from "@/types/interface";

export type IWalletType = (typeof WALLET_TYPES)[number];
export type IWalletTypeFilter = "all" | IWalletType;

export interface IWalletTypeMeta {
	label: string;
	icon: TablerIcon;
	badgeClassName: string;
	iconBgClassName: string;
	iconClassName: string;
}

export interface IWalletItem {
	id: string;
	title: string;
	description: string;
	type: IWalletType;
	currencyCode: TCurrencyCode;
	provider: string | null;
	openingBalance: number;
	balance: number;
	liveBalance: string;
	status: TRecordStatus;
}

export interface IApiWallet {
	id: string;
	userId: string;
	name: string;
	type: "bank" | "cash" | "ewallet" | "card";
	currency: TCurrencyCode;
	provider: string | null;
	openingBalance: string;
	balance: string;
	isArchived: boolean;
	createdAt: string;
	updatedAt: string;
	deletedAt: string | null;
}
