import type { IApiPaginatedResponse } from "@/types/interface";
import { ApiError, type IApiErrorPayload } from "@/utils/errors";

export const API_BASE_URL = (
	import.meta.env?.VITE_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null) => {
	unauthorizedHandler = handler;
};

export type QueryParams = Record<
	string,
	string | number | boolean | null | undefined
>;

export const buildQueryString = (params?: QueryParams): string => {
	if (!params) return "";
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (value === undefined || value === null || value === "") continue;
		search.set(key, String(value));
	}
	const str = search.toString();
	return str ? `?${str}` : "";
};

interface ApiRequestInit extends Omit<RequestInit, "body"> {
	body?: unknown;
	query?: QueryParams;
}

export const apiRequest = async <T>(
	path: string,
	{ body, query, headers, ...init }: ApiRequestInit = {},
): Promise<T> => {
	const url = `${API_BASE_URL}${path}${buildQueryString(query)}`;
	const requestHeaders = new Headers(headers);

	if (body !== undefined && !requestHeaders.has("Content-Type")) {
		requestHeaders.set("Content-Type", "application/json");
	}

	const response = await fetch(url, {
		...init,
		credentials: "include",
		headers: requestHeaders,
		body: body === undefined ? undefined : JSON.stringify(body),
	});

	if (response.status === 204) {
		return undefined as T;
	}

	const contentType = response.headers.get("content-type") ?? "";
	const payload = contentType.includes("application/json")
		? await response.json().catch(() => null)
		: null;

	if (!response.ok) {
		const errorPayload: IApiErrorPayload = payload?.error ?? {
			code: "HTTP_ERROR",
			message: response.statusText || "Request failed",
		};
		if (response.status === 401) {
			unauthorizedHandler?.();
		}
		throw new ApiError(response.status, errorPayload);
	}

	return payload as T;
};

export const api = {
	get: <T>(path: string, query?: QueryParams, signal?: AbortSignal) =>
		apiRequest<{ data: T }>(path, { method: "GET", query, signal }).then(
			(res) => res.data,
		),

	getPaginated: <T>(path: string, query?: QueryParams, signal?: AbortSignal) =>
		apiRequest<IApiPaginatedResponse<T>>(path, {
			method: "GET",
			query,
			signal,
		}),

	post: <T>(path: string, body: unknown) =>
		apiRequest<{ data: T }>(path, { method: "POST", body }).then(
			(res) => res.data,
		),

	patch: <T>(path: string, body: unknown) =>
		apiRequest<{ data: T }>(path, { method: "PATCH", body }).then(
			(res) => res.data,
		),

	delete: (path: string) => apiRequest<void>(path, { method: "DELETE" }),
};
