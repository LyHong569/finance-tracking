import type { IApiExchangeRate } from "@/modules/exchange-rate/interface";
import type { TCurrencyCode } from "@/types/interface";

export const resolveLatestRate = (
	from: TCurrencyCode,
	to: TCurrencyCode,
	rates: IApiExchangeRate[],
): number | null => {
	if (from === to) return 1;
	const sorted = [...rates].sort((a, b) =>
		b.effectiveDate.localeCompare(a.effectiveDate),
	);
	const direct = sorted.find((r) => r.baseCode === from && r.quoteCode === to);
	if (direct) return Number(direct.rate);

	const inverse = sorted.find((r) => r.baseCode === to && r.quoteCode === from);
	if (inverse && Number(inverse.rate) > 0) return 1 / Number(inverse.rate);

	return null;
};

export const getCurrencySymbol = (currency: TCurrencyCode): string =>
	currency === "KHR" ? "៛" : "$";
