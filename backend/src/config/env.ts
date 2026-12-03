import { z } from "zod";

// Bun loads .env automatically; fail at boot if anything is missing.
export const env = z
	.object({
		BASE_URL: z.url(),
		FRONTEND_URL: z.url(),
		DATABASE_URL: z.url(),
		PORT: z.coerce.number().default(3001),
		NODE_ENV: z
			.enum(["development", "production", "test"])
			.default("development"),
	})
	.parse(process.env);
