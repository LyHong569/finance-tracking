import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { openAPI } from "better-auth/plugins";

import { db } from "@/db";
import { createUserDefaults } from "@/modules/auth/auth.defaults";

export const auth = betterAuth({
	database: drizzleAdapter(db, { provider: "pg" }),
	databaseHooks: {
		user: { create: { after: (user) => createUserDefaults(user.id) } },
	},
	emailAndPassword: { enabled: true },
	user: {
		additionalFields: {
			firstName: { type: "string", required: false },
			lastName: { type: "string", required: false },
			// "YYYY-MM-DD"; stored in a date column
			dateOfBirth: { type: "string", required: false },
		},
	},
	plugins: [openAPI()],
});
