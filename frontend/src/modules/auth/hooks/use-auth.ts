import { useRouter } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";
import { toast } from "sonner";

import { ROUTES } from "@/configs/routes";
import { authClient } from "@/lib/auth-client";
import {
	clearCachedSession,
	getSession,
	invalidateSessionCache,
	isSafeRedirect,
	setCachedSession,
} from "@/modules/auth/session";

export const useAuth = () => {
	const router = useRouter();
	const sessionQuery = authClient.useSession();

	useEffect(() => {
		if (!sessionQuery.isPending) {
			setCachedSession(sessionQuery.data ?? null);
		}
	}, [sessionQuery.data, sessionQuery.isPending]);

	const handleSignin = useCallback(
		async (email: string, password: string, redirectTo?: string) => {
			const { error } = await authClient.signIn.email({ email, password });

			if (error) {
				const message = error.message || "Invalid email or password";
				toast.error(message);
				return { ok: false as const, error: message };
			}

			invalidateSessionCache();
			await getSession(true);
			await sessionQuery.refetch();

			if (isSafeRedirect(redirectTo)) {
				await router.history.push(redirectTo);
			} else {
				await router.navigate({ to: ROUTES.OVERVIEW });
			}

			return { ok: true as const };
		},
		[router, sessionQuery],
	);

	const handleGoogleSignin = useCallback(async (redirectTo?: string) => {
		const targetPath = isSafeRedirect(redirectTo)
			? redirectTo
			: ROUTES.OVERVIEW;
		const { error } = await authClient.signIn.social({
			provider: "google",
			callbackURL: `${window.location.origin}${targetPath}`,
			errorCallbackURL: `${window.location.origin}${ROUTES.LOGIN}`,
		});

		if (error) {
			const message = error.message || "Failed to sign in with Google";
			toast.error(message);
			return { ok: false as const, error: message };
		}

		return { ok: true as const };
	}, []);

	const handleSignup = useCallback(
		async (
			input: { name: string; email: string; password: string },
			redirectTo?: string,
		) => {
			const trimmedName = input.name.trim();
			const [firstName, ...rest] = trimmedName.split(/\s+/);
			const lastName = rest.length > 0 ? rest.join(" ") : undefined;

			const { error } = await authClient.signUp.email({
				name: trimmedName,
				email: input.email,
				password: input.password,
				firstName,
				...(lastName ? { lastName } : {}),
			});

			if (error) {
				const message = error.message || "Failed to create account";
				toast.error(message);
				return { ok: false as const, error: message };
			}

			invalidateSessionCache();
			await getSession(true);
			await sessionQuery.refetch();

			toast.success("Account created");

			if (isSafeRedirect(redirectTo)) {
				await router.history.push(redirectTo);
			} else {
				await router.navigate({ to: ROUTES.OVERVIEW });
			}

			return { ok: true as const };
		},
		[router, sessionQuery],
	);

	const handleLogout = useCallback(async () => {
		try {
			await authClient.signOut();
		} finally {
			clearCachedSession();
			await router.navigate({ to: ROUTES.LOGIN });
		}
	}, [router]);

	const refetchSession = useCallback(async () => {
		invalidateSessionCache();
		await getSession(true);
		await sessionQuery.refetch();
	}, [sessionQuery]);

	return {
		user: sessionQuery.data?.user ?? null,
		session: sessionQuery.data?.session ?? null,
		isPending: sessionQuery.isPending,
		isAuthenticated: Boolean(sessionQuery.data?.session),
		handleSignin,
		handleSignup,
		handleGoogleSignin,
		handleLogout,
		refetchSession,
	};
};
