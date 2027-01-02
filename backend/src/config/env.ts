import { z } from "zod";

export const env = z
	.object({
		BASE_URL: z.url(),
		FRONTEND_URL: z.url(),
		DATABASE_URL: z.url(),
		PORT: z.coerce.number().default(3001),
		NODE_ENV: z
			.enum(["development", "production", "test"])
			.default("development"),
		GOOGLE_CLIENT_ID: z.string(),
		GOOGLE_CLIENT_SECRET: z.string(),
	})
	.parse(process.env);
