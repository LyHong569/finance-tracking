import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";

import type { IApiUserSettings } from "../interface";

export const USER_SETTINGS_QUERY_KEYS = {
	all: ["user-settings"] as const,
};

const getUserSettings = async (signal?: AbortSignal) => {
	return await api.get<IApiUserSettings>(
		"/api/user-settings",
		undefined,
		signal,
	);
};

export const useGetUserSettings = () =>
	useQuery({
		queryKey: USER_SETTINGS_QUERY_KEYS.all,
		queryFn: ({ signal }) => getUserSettings(signal),
	});
