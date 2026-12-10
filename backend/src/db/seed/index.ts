import { env } from "@/config/env";
import { logger } from "@/core/logger";
import { db } from "@/db";

import { seedCurrencies } from "./currencies";
import { DEMO_USER, seedDemo } from "./demo";

await seedCurrencies();
logger.info("seeded currencies");

if (env.NODE_ENV !== "production") {
	await seedDemo();
	logger.info("seeded demo user", {
		email: DEMO_USER.email,
		password: DEMO_USER.password,
	});
}

await db.$client.end();
