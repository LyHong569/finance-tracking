import z from "zod";

export const paginationSchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationQuery = z.infer<typeof paginationSchema>;

export const idParamSchema = z.object({ id: z.uuid() });

export const toOffset = ({ page, limit }: PaginationQuery) =>
	(page - 1) * limit;

export const toPaginated = <T>(
	data: T[],
	total: number,
	{ page, limit }: PaginationQuery,
) => ({
	data,
	meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
});
