import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { getErrorMessage } from "@/utils/errors";

import {
	ACCEPTED_AVATAR_TYPES,
	INITIAL_PREFERENCES,
	MAX_AVATAR_SIZE_BYTES,
} from "../constants";
import type {
	IApiUserSettings,
	IUserPreferences,
	IUserProfile,
	TProfileTab,
} from "../interface";
import type {
	PasswordFormOutput,
	PreferenceFormOutput,
	ProfileFormOutput,
} from "./use-profile-form";

const PREFERENCES_STORAGE_KEY = "finance-tracking:preferences";

const loadLocalPreferences = (): Partial<IUserPreferences> => {
	try {
		const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
		return raw ? (JSON.parse(raw) as Partial<IUserPreferences>) : {};
	} catch {
		return {};
	}
};

const saveLocalPreferences = (prefs: IUserPreferences) => {
	try {
		localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
	} catch {
		// Ignore storage quota / privacy mode errors.
	}
};

const splitFullName = (fullName: string) => {
	const parts = fullName.trim().split(/\s+/).filter(Boolean);
	return {
		firstName: parts[0] ?? "",
		lastName: parts.slice(1).join(" ") || undefined,
	};
};

export const useProfile = () => {
	const { user, refetchSession } = useAuth();
	const [activeTab, setActiveTab] = useState<TProfileTab>("profile");
	const [isLoadingSettings, setIsLoadingSettings] = useState(true);
	const [preferences, setPreferences] = useState<IUserPreferences>(() => ({
		...INITIAL_PREFERENCES,
		...loadLocalPreferences(),
	}));
	const [timezone, setTimezone] = useState<string>(
		() => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
	);

	const profile: IUserProfile = {
		fullName: user?.name ?? "",
		email: user?.email ?? "",
		dateOfBirth: user?.dateOfBirth ?? "",
		avatarUrl: user?.image ?? null,
	};

	useEffect(() => {
		const controller = new AbortController();
		setIsLoadingSettings(true);
		api
			.get<IApiUserSettings>("/api/user-settings", undefined, controller.signal)
			.then((settings) => {
				setPreferences((prev) => ({
					...prev,
					defaultCurrency: settings.baseCurrency,
				}));
				setTimezone(settings.timezone);
			})
			.catch((error) => {
				if (error instanceof DOMException && error.name === "AbortError")
					return;
				toast.error(getErrorMessage(error, "Failed to load user settings"));
			})
			.finally(() => {
				if (!controller.signal.aborted) setIsLoadingSettings(false);
			});

		return () => controller.abort();
	}, []);

	const updateProfile = useCallback(
		async (values: ProfileFormOutput) => {
			const { firstName, lastName } = splitFullName(values.fullName);
			const { error } = await authClient.updateUser({
				name: values.fullName,
				firstName,
				lastName,
				dateOfBirth: values.dateOfBirth || undefined,
			});

			if (error) {
				toast.error(error.message || "Failed to update profile");
				return;
			}

			if (user?.email && values.email !== user.email) {
				const emailRes = await authClient.changeEmail({
					newEmail: values.email,
				});
				if (emailRes.error) {
					toast.error(
						emailRes.error.message ||
							"Profile saved, but email change is not enabled",
					);
					await refetchSession();
					return;
				}
			}

			await refetchSession();
			toast.success("Profile updated successfully");
		},
		[user?.email, refetchSession],
	);

	const updateAvatar = useCallback(
		(file: File) => {
			if (
				!ACCEPTED_AVATAR_TYPES.includes(
					file.type as (typeof ACCEPTED_AVATAR_TYPES)[number],
				)
			) {
				toast.error("Please select a JPG, PNG, or WebP image");
				return;
			}

			if (file.size > MAX_AVATAR_SIZE_BYTES) {
				toast.error("Image must be 2MB or smaller");
				return;
			}

			const reader = new FileReader();
			reader.onload = async () => {
				if (typeof reader.result !== "string") return;
				const { error } = await authClient.updateUser({
					image: reader.result,
				});
				if (error) {
					toast.error(error.message || "Failed to update profile photo");
					return;
				}
				await refetchSession();
				toast.success("Profile photo updated");
			};
			reader.onerror = () => {
				toast.error("Failed to read the selected image");
			};
			reader.readAsDataURL(file);
		},
		[refetchSession],
	);

	const removeAvatar = useCallback(async () => {
		const { error } = await authClient.updateUser({ image: null });
		if (error) {
			toast.error(error.message || "Failed to remove profile photo");
			return;
		}
		await refetchSession();
		toast.success("Profile photo removed");
	}, [refetchSession]);

	const updatePassword = useCallback(async (values: PasswordFormOutput) => {
		const { error } = await authClient.changePassword({
			currentPassword: values.currentPassword,
			newPassword: values.newPassword,
			revokeOtherSessions: false,
		});

		if (error) {
			toast.error(error.message || "Failed to update password");
			return false;
		}

		toast.success("Password updated successfully");
		return true;
	}, []);

	const updatePreferences = useCallback(
		async (values: PreferenceFormOutput) => {
			try {
				const browserTz =
					Intl.DateTimeFormat().resolvedOptions().timeZone || timezone;
				const updated = await api.patch<IApiUserSettings>(
					"/api/user-settings",
					{
						baseCurrency: values.defaultCurrency,
						timezone: browserTz,
					},
				);
				const nextPrefs: IUserPreferences = {
					...values,
					defaultCurrency: updated.baseCurrency,
				};
				setPreferences(nextPrefs);
				setTimezone(updated.timezone);
				saveLocalPreferences(nextPrefs);
				toast.success("Preferences saved");
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to save preferences"));
			}
		},
		[timezone],
	);

	return {
		activeTab,
		profile,
		preferences,
		isLoadingSettings,
		setActiveTab,
		updateProfile,
		updateAvatar,
		removeAvatar,
		updatePassword,
		updatePreferences,
	};
};
