import { env } from "@/config/env";
import { db } from "@/db";
import { logger } from "@/core/logger";

import { seedCurrencies } from "./currencies";
import { DEMO_USER, seedDemo } from "./demo";

await seedCurrencies();
logger.info("seeded currencies");

// demo data would create a known login, so never in production
if (env.NODE_ENV !== "production") {
	await seedDemo();
	logger.info("seeded demo user", { email: DEMO_USER.email, password: DEMO_USER.password });
}

await db.$client.end();
