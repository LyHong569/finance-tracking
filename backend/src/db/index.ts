import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "@/config/env";
import { logger } from "@/core/logger";
import * as schema from "@/db/schemas";

const pool = new Pool({
	connectionString: env.DATABASE_URL,
	max: 10,
	idleTimeoutMillis: 30000,
});

export const db = drizzle(pool, {
	schema,
	casing: "snake_case",
	// debug level, so production (min level info) never logs params
	logger: { logQuery: (query, params) => logger.debug("sql", { query, params }) },
});
