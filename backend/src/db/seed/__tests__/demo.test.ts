import { eq } from "drizzle-orm";

import { db } from "@/db";
import { transactions } from "@/db/schemas";
import { useTestDb } from "@/test/db";

import { expect, test } from "bun:test";
import { seedDemo } from "../demo";

useTestDb();

test("demo seed creates data and can be re-run", async () => {
	await seedDemo();
	const demo = await seedDemo();

	const rows = await db
		.select()
		.from(transactions)
		.where(eq(transactions.userId, demo.id));
	expect(rows).toHaveLength(5);
	expect(rows.find((t) => t.note === "Lunch")?.baseAmount).toBe("5.8536");
});
