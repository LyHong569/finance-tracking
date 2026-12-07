import { beforeAll, beforeEach } from "bun:test";
import { sql } from "drizzle-orm";
import { Client } from "pg";

import { db } from "@/db";
import { seedCurrencies } from "@/db/seed/currencies";

let ready: Promise<void> | undefined;

// recreate the test database from the current schema; runs once per `bun test` process
const recreate = async () => {
	const url = new URL(process.env.DATABASE_URL ?? "");
	const name = url.pathname.slice(1);

	const adminUrl = new URL(url);
	adminUrl.pathname = "/postgres";

	const admin = new Client({ connectionString: adminUrl.toString() });
	await admin.connect();
	await admin.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
	await admin.query(`CREATE DATABASE "${name}"`);
	await admin.end();

	// push, not migrate: a fresh database has nothing to rename, so it never prompts
	const push = Bun.spawnSync(["bunx", "drizzle-kit", "push", "--force"], {
		env: process.env,
		stderr: "pipe",
		stdout: "pipe",
	});
	if (push.exitCode !== 0) {
		throw new Error(`drizzle-kit push failed:\n${push.stdout}\n${push.stderr}`);
	}
};

export const setupTestDb = () => (ready ??= recreate());

// wipe every table, then re-seed reference data the schema's foreign keys need
export const resetDb = async () => {
	const { rows } = await db.execute<{ tablename: string }>(
		sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
	);
	const tables = rows.map((r) => `"${r.tablename}"`).join(", ");
	await db.execute(sql.raw(`TRUNCATE ${tables} RESTART IDENTITY CASCADE`));

	await seedCurrencies();
};

// call at the top of a DB-backed test file: fresh schema once, empty tables before each test
export const useTestDb = () => {
	beforeAll(setupTestDb, 60_000);
	beforeEach(resetDb);
};
