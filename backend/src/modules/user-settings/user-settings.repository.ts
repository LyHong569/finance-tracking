import { and, eq, isNull } from "drizzle-orm";

import { db } from "@/db";
import { transactions, userSettings } from "@/db/schemas";

import type { UpdateUserSettingsInput } from "./user-settings.schema";

export const userSettingsRepository = {
	find: (userId: string) =>
		db
			.select()
			.from(userSettings)
			.where(eq(userSettings.userId, userId))
			.then((r) => r[0]),

	upsert: (userId: string, input: UpdateUserSettingsInput = {}) =>
		db
			.insert(userSettings)
			.values({ userId, ...input })
			.onConflictDoUpdate({
				target: userSettings.userId,
				set: { ...input, updatedAt: new Date() },
			})
			.returning()
			.then((r) => r[0]),

	countTransactions: (userId: string) =>
		db.$count(
			transactions,
			and(eq(transactions.userId, userId), isNull(transactions.deletedAt)),
		),
};
