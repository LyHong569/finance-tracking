import {
	IconBuildingBank,
	IconCash,
	IconCreditCard,
	IconDeviceMobile,
} from "@tabler/icons-react";

import { CURRENCY_CODES, WALLET_TYPES } from "@/configs/data";

import type {
	IWalletType,
	IWalletTypeFilter,
	IWalletTypeMeta,
} from "./interface";

export const WALLET_TYPE_CONFIG: Record<IWalletType, IWalletTypeMeta> = {
	bank: {
		label: "Bank",
		icon: IconBuildingBank,
		badgeClassName: "bg-primary-container text-on-primary-container",
		iconBgClassName: "bg-primary-container",
		iconClassName: "text-on-primary-container",
	},
	ewallet: {
		label: "E-Wallet",
		icon: IconDeviceMobile,
		badgeClassName: "bg-secondary-container text-on-secondary-container",
		iconBgClassName: "bg-secondary-container",
		iconClassName: "text-on-secondary-container",
	},
	cash: {
		label: "Cash",
		icon: IconCash,
		badgeClassName: "bg-warning-container text-on-warning-container",
		iconBgClassName: "bg-warning-container",
		iconClassName: "text-on-warning-container",
	},
	card: {
		label: "Card",
		icon: IconCreditCard,
		badgeClassName: "bg-tertiary-container text-on-tertiary-container",
		iconBgClassName: "bg-tertiary-container",
		iconClassName: "text-on-tertiary-container",
	},
};

export const WALLET_TYPE_OPTIONS: {
	value: IWalletType;
	label: string;
}[] = WALLET_TYPES.map((type) => ({
	value: type,
	label: WALLET_TYPE_CONFIG[type].label,
}));

export const WALLET_TYPE_FILTERS: {
	value: IWalletTypeFilter;
	label: string;
}[] = [{ value: "all", label: "All Types" }, ...WALLET_TYPE_OPTIONS];

export const CURRENCY_OPTIONS = CURRENCY_CODES.map((code) => ({
	value: code,
	label: code,
}));
