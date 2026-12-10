import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const addRate = (
	baseCode: string,
	quoteCode: string,
	rate: number,
	effectiveDate: string,
) =>
	user.request("/api/exchange-rates", {
		method: "POST",
		body: { baseCode, quoteCode, rate, effectiveDate },
	});

const resolve = (query: string) =>
	user.request(`/api/exchange-rates/rate?${query}`);

describe("GET /api/exchange-rates/rate", () => {
	test("uses the latest rate on or before the date", async () => {
		await addRate("USD", "KHR", 4000, "2026-01-01");
		await addRate("USD", "KHR", 4100, "2026-06-01");
		await addRate("USD", "KHR", 4200, "2026-12-01");

		const res = await resolve("from=USD&to=KHR&date=2026-07-15");

		expect((await res.json()).data).toMatchObject({
			rate: "4100.00000000",
			effectiveDate: "2026-06-01",
		});
	});

	test("inverts a rate stored in the other direction", async () => {
		await addRate("USD", "KHR", 4100, "2026-01-01");

		const res = await resolve("from=KHR&to=USD&date=2026-02-01");

		expect((await res.json()).data.rate).toBe("0.00024390");
	});

	test("returns 404 when no rate exists yet", async () => {
		await addRate("USD", "KHR", 4100, "2026-06-01");

		const res = await resolve("from=USD&to=KHR&date=2026-05-31");

		expect(res.status).toBe(404);
		expect((await res.json()).error.code).toBe("EXCHANGE_RATE_NOT_FOUND");
	});

	test("one rate per pair per day", async () => {
		await addRate("USD", "KHR", 4100, "2026-06-01");

		expect((await addRate("USD", "KHR", 4150, "2026-06-01")).status).toBe(409);
	});
});
