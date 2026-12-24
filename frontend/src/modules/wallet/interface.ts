import type { TablerIcon } from "@tabler/icons-react";

import type { WALLET_STATUSES, WALLET_TYPES } from "@/configs/data";

export type IWalletType = (typeof WALLET_TYPES)[number];
export type IWalletTypeFilter = "all" | IWalletType;
export type IWalletStatus = (typeof WALLET_STATUSES)[number];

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
	currencyCode: string;
	liveBalance: string;
	status: IWalletStatus;
}
