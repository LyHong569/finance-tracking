import {
	IconBolt,
	IconBriefcase,
	IconCar,
	IconCoffee,
	IconDeviceTv,
	IconGift,
	IconHeartHandshake,
	IconHome,
	IconShoppingCart,
	IconToolsKitchen2,
	IconTrendingUp,
	IconWallet,
	type TablerIcon,
} from "@tabler/icons-react";

import type {
	ICategoryColorOption,
	ICategoryIconOption,
	ICategoryItem,
	TCategoryColorKey,
	TCategoryIconKey,
} from "./interface";

export const CATEGORY_ICON_MAP = {
	"shopping-cart": { label: "Groceries", icon: IconShoppingCart },
	"tools-kitchen": { label: "Dining", icon: IconToolsKitchen2 },
	coffee: { label: "Coffee", icon: IconCoffee },
	home: { label: "Housing", icon: IconHome },
	bolt: { label: "Utilities", icon: IconBolt },
	car: { label: "Transport", icon: IconCar },
	"device-tv": { label: "Entertainment", icon: IconDeviceTv },
	"heart-handshake": { label: "Health", icon: IconHeartHandshake },
	briefcase: { label: "Salary", icon: IconBriefcase },
	"trending-up": { label: "Investment", icon: IconTrendingUp },
	gift: { label: "Gift", icon: IconGift },
	wallet: { label: "General", icon: IconWallet },
} as const satisfies Record<string, { label: string; icon: TablerIcon }>;

export const CATEGORY_ICON_OPTIONS: ICategoryIconOption[] = (
	Object.keys(CATEGORY_ICON_MAP) as TCategoryIconKey[]
).map((key) => ({
	value: key,
	label: CATEGORY_ICON_MAP[key].label,
	icon: CATEGORY_ICON_MAP[key].icon,
}));

export const CATEGORY_COLOR_MAP = {
	primary: {
		label: "Emerald",
		containerClassName: "bg-primary-container text-on-primary-container",
		dotClassName: "bg-primary",
	},
	secondary: {
		label: "Sage",
		containerClassName: "bg-secondary-container text-on-secondary-container",
		dotClassName: "bg-secondary",
	},
	warning: {
		label: "Amber",
		containerClassName: "bg-warning-container text-on-warning-container",
		dotClassName: "bg-warning",
	},
	tertiary: {
		label: "Rose",
		containerClassName: "bg-tertiary-container text-on-tertiary-container",
		dotClassName: "bg-tertiary",
	},
	error: {
		label: "Red",
		containerClassName: "bg-error-container text-on-error-container",
		dotClassName: "bg-error",
	},
} as const satisfies Record<
	string,
	{ label: string; containerClassName: string; dotClassName: string }
>;

export const CATEGORY_COLOR_OPTIONS: ICategoryColorOption[] = (
	Object.keys(CATEGORY_COLOR_MAP) as TCategoryColorKey[]
).map((key) => ({
	value: key,
	...CATEGORY_COLOR_MAP[key],
}));

export const CATEGORIES: ICategoryItem[] = [
	{
		id: "cat-food",
		name: "Food & Dining",
		type: "expense",
		parentId: null,
		icon: "tools-kitchen",
		color: "primary",
		isArchived: false,
	},
	{
		id: "cat-groceries",
		name: "Groceries & Markets",
		type: "expense",
		parentId: "cat-food",
		icon: "shopping-cart",
		color: "primary",
		isArchived: false,
	},
	{
		id: "cat-coffee",
		name: "Coffee & Drinks",
		type: "expense",
		parentId: "cat-food",
		icon: "coffee",
		color: "warning",
		isArchived: false,
	},
	{
		id: "cat-housing",
		name: "Housing & Utilities",
		type: "expense",
		parentId: null,
		icon: "home",
		color: "secondary",
		isArchived: false,
	},
	{
		id: "cat-utilities",
		name: "Electricity & Internet",
		type: "expense",
		parentId: "cat-housing",
		icon: "bolt",
		color: "warning",
		isArchived: false,
	},
	{
		id: "cat-transport",
		name: "Transport & Fuel",
		type: "expense",
		parentId: null,
		icon: "car",
		color: "tertiary",
		isArchived: false,
	},
	{
		id: "cat-entertainment",
		name: "Entertainment",
		type: "expense",
		parentId: null,
		icon: "device-tv",
		color: "error",
		isArchived: true,
	},
	{
		id: "cat-salary",
		name: "Salary",
		type: "income",
		parentId: null,
		icon: "briefcase",
		color: "primary",
		isArchived: false,
	},
	{
		id: "cat-freelance",
		name: "Freelance & Consulting",
		type: "income",
		parentId: "cat-salary",
		icon: "trending-up",
		color: "secondary",
		isArchived: false,
	},
	{
		id: "cat-investment",
		name: "Investments",
		type: "income",
		parentId: null,
		icon: "trending-up",
		color: "primary",
		isArchived: false,
	},
];
