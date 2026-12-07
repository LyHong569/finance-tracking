import { app } from "@/app";

type JsonInit = Omit<RequestInit, "body"> & { body?: unknown };

let seq = 0;

// signs up a fresh user through the real auth route and returns a request helper carrying its session cookie
export const signIn = async () => {
	const res = await app.request("/api/auth/sign-up/email", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			name: "Test User",
			email: `user${++seq}-${Date.now()}@test.local`,
			password: "password1234",
		}),
	});
	if (!res.ok) throw new Error(`sign-up failed: ${res.status} ${await res.text()}`);

	const { user } = (await res.json()) as { user: { id: string } };
	const cookie = res.headers
		.getSetCookie()
		.map((c) => c.split(";")[0])
		.join("; ");

	const request = (path: string, { body, headers, ...init }: JsonInit = {}) =>
		app.request(path, {
			...init,
			headers: { cookie, "Content-Type": "application/json", ...headers },
			body: body === undefined ? undefined : JSON.stringify(body),
		});

	return { userId: user.id, request };
};
