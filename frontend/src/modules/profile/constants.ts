import { CURRENCY_CODES } from "@/configs/data";

import type {
	IUserPreferences,
	IUserProfile,
	TDateFormat,
	TStartOfWeek,
	TThemePreference,
} from "./interface";

export const DATE_FORMATS: readonly TDateFormat[] = [
	"MMM DD, YYYY",
	"DD/MM/YYYY",
	"YYYY-MM-DD",
] as const;

export const START_OF_WEEK_VALUES: readonly TStartOfWeek[] = [
	"monday",
	"sunday",
] as const;

export const THEME_PREFERENCES: readonly TThemePreference[] = [
	"light",
	"dark",
	"system",
] as const;

export const CURRENCY_OPTIONS = CURRENCY_CODES.map((code) => ({
	value: code,
	label: code === "USD" ? "USD ($)" : "KHR (៛)",
}));

export const DATE_FORMAT_OPTIONS: { value: TDateFormat; label: string }[] = [
	{ value: "MMM DD, YYYY", label: "May 14, 2026 (MMM DD, YYYY)" },
	{ value: "DD/MM/YYYY", label: "14/05/2026 (DD/MM/YYYY)" },
	{ value: "YYYY-MM-DD", label: "2026-05-14 (YYYY-MM-DD)" },
];

export const START_OF_WEEK_OPTIONS: { value: TStartOfWeek; label: string }[] = [
	{ value: "monday", label: "Monday" },
	{ value: "sunday", label: "Sunday" },
];

export const THEME_OPTIONS: { value: TThemePreference; label: string }[] = [
	{ value: "light", label: "Light" },
	{ value: "dark", label: "Dark" },
	{ value: "system", label: "System" },
];

export const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
export const ACCEPTED_AVATAR_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp",
] as const;

export const PASSWORD_RULES = [
	{
		label: "At least 8 characters",
		message: "Password must be at least 8 characters",
		test: (val: string) => val.length >= 8,
	},
	{
		label: "At least one uppercase letter",
		message: "Password must include at least one uppercase letter",
		test: (val: string) => /[A-Z]/.test(val),
	},
	{
		label: "At least one lowercase letter",
		message: "Password must include at least one lowercase letter",
		test: (val: string) => /[a-z]/.test(val),
	},
	{
		label: "At least one number",
		message: "Password must include at least one number",
		test: (val: string) => /\d/.test(val),
	},
] as const;

export const INITIAL_PROFILE: IUserProfile = {
	fullName: "Sarah Chen",
	email: "sarah.chen@example.com",
	dateOfBirth: "1996-05-14",
	avatarUrl: null,
};

export const INITIAL_PREFERENCES: IUserPreferences = {
	defaultCurrency: "USD",
	dateFormat: "MMM DD, YYYY",
	startOfWeek: "monday",
	theme: "system",
};

export const getInitials = (fullName: string): string => {
	const parts = fullName.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "U";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};
