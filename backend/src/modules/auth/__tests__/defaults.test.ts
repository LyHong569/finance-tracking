import { expect, test } from "bun:test";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { categories, userSettings, wallets } from "@/db/schemas";
import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";

import { DEFAULT_CATEGORIES } from "../auth.defaults";

useTestDb();

test("sign-up creates settings, default categories and a Cash wallet", async () => {
	const { userId } = await signIn();

	const [settings, userCategories, userWallets] = await Promise.all([
		db.select().from(userSettings).where(eq(userSettings.userId, userId)),
		db.select().from(categories).where(eq(categories.userId, userId)),
		db.select().from(wallets).where(eq(wallets.userId, userId)),
	]);

	expect(settings).toHaveLength(1);
	expect(userCategories).toHaveLength(DEFAULT_CATEGORIES.length);
	expect(userWallets.map((w) => w.name)).toEqual(["Cash"]);
});
