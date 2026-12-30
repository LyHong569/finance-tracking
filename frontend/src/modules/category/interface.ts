import type { TablerIcon } from "@tabler/icons-react";

import type { TCategoryType } from "@/types/interface";

import type { CATEGORY_COLOR_MAP, CATEGORY_ICON_MAP } from "./constants";

export type TCategoryIconKey = keyof typeof CATEGORY_ICON_MAP;
export type TCategoryColorKey = keyof typeof CATEGORY_COLOR_MAP;

export interface ICategoryIconOption {
	value: TCategoryIconKey;
	label: string;
	icon: TablerIcon;
}

export interface ICategoryColorOption {
	value: TCategoryColorKey;
	label: string;
	containerClassName: string;
	dotClassName: string;
}

export interface ICategoryItem {
	id: string;
	name: string;
	type: TCategoryType;
	parentId: string | null;
	icon: TCategoryIconKey;
	color: TCategoryColorKey;
	isArchived: boolean;
}

export interface ICategoryGroup {
	parent: ICategoryItem;
	children: ICategoryItem[];
}

export interface IApiCategory {
	id: string;
	userId: string;
	parentId: string | null;
	name: string;
	type: TCategoryType;
	icon: string | null;
	color: string | null;
	isArchived: boolean;
	createdAt: string;
	updatedAt: string;
	deletedAt: string | null;
}
