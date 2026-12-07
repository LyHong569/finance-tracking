import z from "zod";

export const decimal = z.coerce.number().positive().transform(String);
