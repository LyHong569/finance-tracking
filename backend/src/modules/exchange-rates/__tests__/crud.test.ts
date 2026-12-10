import { signIn } from "@/test/auth";
import { useTestDb } from "@/test/db";

import { beforeEach, describe, expect, test } from "bun:test";

useTestDb();

let user: Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
	user = await signIn();
});

const create = async () => {
	const res = await user.request("/api/exchange-rates", {
		method: "POST",
		body: {
			baseCode: "USD",
			quoteCode: "KHR",
			rate: 4100,
			effectiveDate: "2026-06-01",
		},
	});
	expect(res.status).toBe(201);
	return (await res.json()).data as { id: string };
};

describe("/api/exchange-rates", () => {
	test("lists, updates and deletes the user's own rates", async () => {
		const { id } = await create();

		expect(
			(await (await user.request("/api/exchange-rates")).json()).meta.total,
		).toBe(1);

		const patched = await user.request(`/api/exchange-rates/${id}`, {
			method: "PATCH",
			body: { rate: 4120 },
		});
		expect((await patched.json()).data.rate).toBe("4120.00000000");

		expect(
			(await user.request(`/api/exchange-rates/${id}`, { method: "DELETE" }))
				.status,
		).toBe(204);
		expect((await user.request(`/api/exchange-rates/${id}`)).status).toBe(404);
	});

	test("hides other users' rates", async () => {
		const { id } = await create();
		const other = await signIn();

		expect((await other.request(`/api/exchange-rates/${id}`)).status).toBe(404);
		expect(
			(await (await other.request("/api/exchange-rates")).json()).meta.total,
		).toBe(0);
	});
});
