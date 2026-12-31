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
