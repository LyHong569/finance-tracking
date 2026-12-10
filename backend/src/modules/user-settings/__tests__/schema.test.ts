import { expect, test } from "bun:test";
import { updateUserSettingsSchema } from "../user-settings.schema";

test("timezone must be a real IANA zone", () => {
	expect(
		updateUserSettingsSchema.safeParse({ timezone: "Asia/Phnom_Penh" }).success,
	).toBe(true);
	expect(
		updateUserSettingsSchema.safeParse({ timezone: "Mars/Olympus" }).success,
	).toBe(false);
});
