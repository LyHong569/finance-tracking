import type { TablerIcon } from "@tabler/icons-react";

import type { WALLET_TYPES } from "@/configs/data";
import type { TRecordStatus } from "@/types/interface";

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
	currencyCode: string;
	liveBalance: string;
	status: TRecordStatus;
}
