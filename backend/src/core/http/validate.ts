import type { ValidationTargets } from "hono";
import { validator } from "hono/validator";
import type z from "zod";

import { AppError } from "./errors";

export const validate = <
	Target extends keyof ValidationTargets,
	Schema extends z.ZodType,
>(
	target: Target,
	schema: Schema,
) =>
	validator(target, (value) => {
		const result = schema.safeParse(value);
		if (!result.success) {
			throw new AppError("VALIDATION_FAILED", result.error.issues);
		}
		return result.data as z.output<Schema>;
	});
