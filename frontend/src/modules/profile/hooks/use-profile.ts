import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
	ACCEPTED_AVATAR_TYPES,
	INITIAL_PREFERENCES,
	INITIAL_PROFILE,
	MAX_AVATAR_SIZE_BYTES,
} from "../constants";
import type { IUserPreferences, IUserProfile, TProfileTab } from "../interface";
import type {
	PasswordFormOutput,
	PreferenceFormOutput,
	ProfileFormOutput,
} from "./use-profile-form";

interface IUseProfileOptions {
	initialProfile?: IUserProfile;
	initialPreferences?: IUserPreferences;
}

export const useProfile = (options: IUseProfileOptions = {}) => {
	const {
		initialProfile = INITIAL_PROFILE,
		initialPreferences = INITIAL_PREFERENCES,
	} = options;

	const [activeTab, setActiveTab] = useState<TProfileTab>("profile");
	const [profile, setProfile] = useState<IUserProfile>(initialProfile);
	const [preferences, setPreferences] =
		useState<IUserPreferences>(initialPreferences);

	const updateProfile = useCallback((values: ProfileFormOutput) => {
		setProfile((prev) => ({
			...prev,
			fullName: values.fullName,
			email: values.email,
			dateOfBirth: values.dateOfBirth,
		}));
		toast.success("Profile updated successfully");
	}, []);

	const updateAvatar = useCallback((file: File) => {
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
		reader.onload = () => {
			if (typeof reader.result === "string") {
				setProfile((prev) => ({
					...prev,
					avatarUrl: reader.result as string,
				}));
				toast.success("Profile photo updated");
			}
		};
		reader.onerror = () => {
			toast.error("Failed to read the selected image");
		};
		reader.readAsDataURL(file);
	}, []);

	const removeAvatar = useCallback(() => {
		setProfile((prev) => ({
			...prev,
			avatarUrl: null,
		}));
		toast.success("Profile photo removed");
	}, []);

	const updatePassword = useCallback((_values: PasswordFormOutput) => {
		toast.success("Password updated successfully");
	}, []);

	const updatePreferences = useCallback((values: PreferenceFormOutput) => {
		setPreferences(values);
		toast.success("Preferences saved");
	}, []);

	return {
		activeTab,
		profile,
		preferences,
		setActiveTab,
		updateProfile,
		updateAvatar,
		removeAvatar,
		updatePassword,
		updatePreferences,
	};
};
