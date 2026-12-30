import type { TCurrencyCode } from "@/types/interface";

export type TProfileTab = "profile" | "password" | "preference";

export type TThemePreference = "light" | "dark" | "system";

export type TDateFormat = "MMM DD, YYYY" | "DD/MM/YYYY" | "YYYY-MM-DD";

export type TStartOfWeek = "monday" | "sunday";

export interface IUserProfile {
	fullName: string;
	email: string;
	dateOfBirth: string;
	avatarUrl: string | null;
}

export interface IUserPreferences {
	defaultCurrency: TCurrencyCode;
	dateFormat: TDateFormat;
	startOfWeek: TStartOfWeek;
	theme: TThemePreference;
}

export interface IApiUserSettings {
	userId: string;
	baseCurrency: TCurrencyCode;
	timezone: string;
	updatedAt: string;
}
