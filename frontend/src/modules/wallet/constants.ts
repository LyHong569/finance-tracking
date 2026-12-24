import {
	IconBuildingBank,
	IconCash,
	IconCreditCard,
	IconDeviceMobile,
} from "@tabler/icons-react";

import { CURRENCY_CODES, WALLET_TYPES } from "@/configs/data";

import type {
	IWalletItem,
	IWalletStatus,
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

export const WALLET_STATUS_FILTERS: {
	value: IWalletStatus;
	label: string;
}[] = [
	{ value: "active", label: "Active" },
	{ value: "archived", label: "Archived" },
];

export const WALLETS: IWalletItem[] = [
	{
		id: "aba-bank-usd",
		title: "ABA Bank USD",
		description: "ABA Bank - Checking",
		type: "bank",
		currencyCode: "USD",
		liveBalance: "$124,500.00",
		status: "active",
	},
	{
		id: "wing-wallet-khr",
		title: "ABA Bank USD",
		description: "Wing Bank - Mobile QR",
		type: "ewallet",
		currencyCode: "KHR",
		liveBalance: "120,000.00 KHR",
		status: "archived",
	},
];
