import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { API_BASE_URL } from "./api";

export const authClient = createAuthClient({
	baseURL: API_BASE_URL,
	fetchOptions: {
		credentials: "include",
	},
	plugins: [
		inferAdditionalFields({
			user: {
				firstName: { type: "string", required: false },
				lastName: { type: "string", required: false },
				dateOfBirth: { type: "string", required: false },
			},
		}),
	],
});

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthUser = AuthSession["user"];
