import { db } from "@/db";
import { currencies } from "@/db/schemas";

// reference data every environment needs; safe to re-run
export const seedCurrencies = () =>
	db
		.insert(currencies)
		.values([
			{ code: "USD", name: "US Dollar", symbol: "$", decimals: 2 },
			{ code: "KHR", name: "Cambodian Riel", symbol: "៛", decimals: 0 },
		])
		.onConflictDoNothing();
