import { asc } from "drizzle-orm";

import { db } from "@/db";
import { currencies } from "@/db/schemas";

export const currencyRepository = {
	findMany: () => db.select().from(currencies).orderBy(asc(currencies.code)),
};
