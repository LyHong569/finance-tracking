import type z from "zod";

export const patchSchema = <S extends z.ZodObject>(schema: S) =>
	schema
		.partial()
		.refine((value) => Object.keys(value).length > 0, "Nothing to update");
