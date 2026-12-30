import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { TCurrencyCode } from "@/types/interface";

import type { IApiUserSettings } from "../interface";
import { USER_SETTINGS_QUERY_KEYS } from "./use-get-user-settings";

export interface UpdateUserSettingsPayload {
	baseCurrency?: TCurrencyCode;
	timezone?: string;
}

const requestUpdateUserSettings = async (body: UpdateUserSettingsPayload) => {
	return await api.patch<IApiUserSettings>("/api/user-settings", body);
};

export const useSaveUserSettings = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (body: UpdateUserSettingsPayload) =>
			requestUpdateUserSettings(body),
		onSuccess: (updated) => {
			queryClient.setQueryData(USER_SETTINGS_QUERY_KEYS.all, updated);
		},
	});
};
