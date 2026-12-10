import { sql } from "drizzle-orm";
import { Client } from "pg";

import { db } from "@/db";
import { seedCurrencies } from "@/db/seed/currencies";

import { beforeAll, beforeEach } from "bun:test";

let ready: Promise<void> | undefined;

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

export const resetDb = async () => {
	const { rows } = await db.execute<{ tablename: string }>(
		sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`,
	);
	const tables = rows.map((r) => `"${r.tablename}"`).join(", ");
	await db.execute(sql.raw(`TRUNCATE ${tables} RESTART IDENTITY CASCADE`));

	await seedCurrencies();
};

export const useTestDb = () => {
	beforeAll(setupTestDb, 60_000);
	beforeEach(resetDb);
};
