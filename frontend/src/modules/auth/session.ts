import { type AuthSession, authClient } from "@/lib/auth-client";

const SESSION_CACHE_TTL_MS = 30_000;

let cachedSession: AuthSession | null | undefined;
let cachedAt = 0;
let inFlight: Promise<AuthSession | null> | null = null;

export const getSession = async (
	force = false,
): Promise<AuthSession | null> => {
	const now = Date.now();
	if (
		!force &&
		cachedSession !== undefined &&
		now - cachedAt < SESSION_CACHE_TTL_MS
	) {
		return cachedSession;
	}

	if (!force && inFlight) {
		return inFlight;
	}

	inFlight = authClient
		.getSession()
		.then((res) => {
			const session = res.data ?? null;
			cachedSession = session;
			cachedAt = Date.now();
			return session;
		})
		.catch(() => {
			cachedSession = null;
			cachedAt = Date.now();
			return null;
		})
		.finally(() => {
			inFlight = null;
		});

	return inFlight;
};

export const setCachedSession = (session: AuthSession | null) => {
	cachedSession = session;
	cachedAt = Date.now();
};

export const clearCachedSession = () => {
	cachedSession = null;
	cachedAt = 0;
	inFlight = null;
};

export const invalidateSessionCache = () => {
	cachedSession = undefined;
	cachedAt = 0;
};

export const isSafeRedirect = (value: unknown): value is string =>
	typeof value === "string" && value.startsWith("/") && !value.startsWith("//");
