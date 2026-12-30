import type { TCurrencyCode } from "@/types/interface";

export const formatCurrencyAmount = (
	amount: number,
	currency: TCurrencyCode = "USD",
): string => {
	const abs = Math.abs(amount);
	const sign = amount < 0 ? "-" : "";

	if (currency === "KHR") {
		return `${sign}៛${abs.toLocaleString("en-US", {
			minimumFractionDigits: 0,
			maximumFractionDigits: 2,
		})}`;
	}

	return `${sign}$${abs.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	})}`;
};
