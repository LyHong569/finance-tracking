export interface IApiErrorPayload {
	code: string;
	message: string;
	details?: unknown;
	requestId?: string;
}

export class ApiError extends Error {
	readonly status: number;
	readonly code: string;
	readonly details?: unknown;
	readonly requestId?: string;

	constructor(status: number, payload: IApiErrorPayload) {
		super(payload.message);
		this.name = "ApiError";
		this.status = status;
		this.code = payload.code;
		this.details = payload.details;
		this.requestId = payload.requestId;
	}
}

export const getErrorMessage = (
	error: unknown,
	fallback = "Something went wrong",
): string => {
	if (error instanceof ApiError) return error.message;
	if (error instanceof Error && error.message) return error.message;
	return fallback;
};
