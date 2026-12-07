import { db } from "@/db";
import { currencies } from "@/db/schemas";

export const seedCurrencies = () =>
	db
		.insert(currencies)
		.values([
			{ code: "USD", name: "US Dollar", symbol: "$", decimals: 2 },
			{ code: "KHR", name: "Cambodian Riel", symbol: "៛", decimals: 0 },
		])
		.onConflictDoNothing();
