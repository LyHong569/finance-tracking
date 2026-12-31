import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useGetTransactionList } from "@/modules/transactions/hooks/use-get-transaction-list";
import { getErrorMessage } from "@/utils/errors";

import {
	ACCEPTED_AVATAR_TYPES,
	INITIAL_PREFERENCES,
	MAX_AVATAR_SIZE_BYTES,
} from "../constants";
import type { IUserPreferences, IUserProfile, TProfileTab } from "../interface";
import { useGetUserSettings } from "./use-get-user-settings";
import type {
	PasswordFormValues,
	PreferenceFormValues,
	ProfileFormValues,
} from "./use-profile-form";
import { useSaveUserSettings } from "./use-save-user-settings";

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
	const [localPreferences, setLocalPreferences] = useState<IUserPreferences>(
		() => ({
			...INITIAL_PREFERENCES,
			...loadLocalPreferences(),
		}),
	);

	const userSettingsQuery = useGetUserSettings();
	const transactionsCheckQuery = useGetTransactionList({ page: 1, limit: 1 });
	const saveUserSettingsMutation = useSaveUserSettings();
	const hasTransactions = (transactionsCheckQuery.data?.meta.total ?? 0) > 0;

	useEffect(() => {
		if (userSettingsQuery.error) {
			toast.error(
				getErrorMessage(
					userSettingsQuery.error,
					"Failed to load user settings",
				),
			);
		}
	}, [userSettingsQuery.error]);

	const timezone =
		userSettingsQuery.data?.timezone ??
		Intl.DateTimeFormat().resolvedOptions().timeZone ??
		"UTC";

	const preferences = useMemo<IUserPreferences>(
		() => ({
			...localPreferences,
			...(userSettingsQuery.data
				? { defaultCurrency: userSettingsQuery.data.baseCurrency }
				: {}),
		}),
		[localPreferences, userSettingsQuery.data],
	);

	const profile: IUserProfile = {
		fullName: user?.name ?? "",
		email: user?.email ?? "",
		dateOfBirth: user?.dateOfBirth ?? "",
		avatarUrl: user?.image ?? null,
	};

	const updateProfile = useCallback(
		async (values: ProfileFormValues) => {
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

	const updatePassword = useCallback(async (values: PasswordFormValues) => {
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
		async (values: PreferenceFormValues) => {
			try {
				const browserTz =
					Intl.DateTimeFormat().resolvedOptions().timeZone || timezone;
				const updated = await saveUserSettingsMutation.mutateAsync({
					baseCurrency: values.defaultCurrency,
					timezone: browserTz,
				});
				const nextPrefs: IUserPreferences = {
					...values,
					defaultCurrency: updated.baseCurrency,
				};
				setLocalPreferences(nextPrefs);
				saveLocalPreferences(nextPrefs);
				toast.success("Preferences saved");
			} catch (error) {
				toast.error(getErrorMessage(error, "Failed to save preferences"));
			}
		},
		[timezone, saveUserSettingsMutation],
	);

	return {
		activeTab,
		profile,
		preferences,
		isLoadingSettings: userSettingsQuery.isLoading,
		hasTransactions,
		setActiveTab,
		updateProfile,
		updateAvatar,
		removeAvatar,
		updatePassword,
		updatePreferences,
	};
};
