import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { openAPI } from "better-auth/plugins";

import { CURRENCY_CODES, DEFAULT_CATEGORIES } from "@/config/constants";
import { env } from "@/config/env";
import { db } from "@/db";
import { categories, userSettings, wallets } from "@/db/schemas";

export const auth = betterAuth({
	database: drizzleAdapter(db, { provider: "pg" }),
	trustedOrigins: [env.FRONTEND_URL],
	databaseHooks: {
		user: { create: { after: (user) => createUserDefaults(user.id) } },
	},
	emailAndPassword: { enabled: true },
	user: {
		additionalFields: {
			firstName: { type: "string", required: false },
			lastName: { type: "string", required: false },
			dateOfBirth: { type: "string", required: false },
		},
	},
	socialProviders: {
		google: {
			clientId: env.GOOGLE_CLIENT_ID,
			clientSecret: env.GOOGLE_CLIENT_SECRET,
			mapProfileToUser: (profile) => ({
				firstName: profile.given_name,
				lastName: profile.family_name,
			}),
		},
	},
	plugins: [openAPI()],
});

const createUserDefaults = (userId: string) =>
	db.transaction(async (tx) => {
		await tx.insert(userSettings).values({ userId });
		await tx
			.insert(categories)
			.values(DEFAULT_CATEGORIES.map((category) => ({ ...category, userId })));
		await tx.insert(wallets).values({
			userId,
			name: "Cash",
			type: "cash",
			currency: CURRENCY_CODES[0],
		});
	});
