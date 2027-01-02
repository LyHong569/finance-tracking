import type React from "react";

import type { TRANSACTION_TYPES } from "@/configs/data";
import type { TCategoryType, TCurrencyCode } from "@/types/interface";

export type ITransactionType = (typeof TRANSACTION_TYPES)[number];
export type ITransactionTypeFilter = "all" | ITransactionType;

export interface CategoryOption {
	id: string;
	name: string;
	icon: React.ComponentType<{ className?: string; stroke?: number }>;
	defaultType: TCategoryType;
}

export interface WalletOption {
	id: string;
	name: string;
	type: string;
	currency: TCurrencyCode;
}

export interface ITransactionItem {
	id: string;
	no: string;
	category: string;
	categoryId: string | null;
	icon: React.ComponentType<{ className?: string; stroke?: number }>;
	wallet: string;
	walletId: string;
	destinationWallet?: string;
	destinationWalletId: string | null;
	walletType: string;
	date: string;
	rawDate: string;
	amount: number;
	destinationAmount: number | null;
	baseAmount: number;
	currency: TCurrencyCode;
	type: ITransactionType;
	note: string;
	rawNote: string;
}

export interface IApiTransaction {
	id: string;
	userId: string;
	no: string;
	type: "income" | "expense" | "transfer";
	walletId: string;
	destinationWalletId: string | null;
	categoryId: string | null;
	amount: string;
	date: string;
	currency: TCurrencyCode;
	destinationAmount: string | null;
	exchangeRate: string;
	baseAmount: string;
	note: string | null;
	createdAt: string;
	updatedAt: string;
	deletedAt: string | null;
}
