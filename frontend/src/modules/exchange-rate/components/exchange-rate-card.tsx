import { cn } from "cn";
import dayjs from "dayjs";
import type React from "react";

import { Badge } from "@/components/ui/badge";

import { CURRENCY_META, formatRateValue } from "../constants";
import type { IExchangeRateSummary } from "../interface";

export interface IExchangeRateCardProps {
	summary: IExchangeRateSummary;
	className?: string;
}

export const ExchangeRateCard: React.FC<IExchangeRateCardProps> = ({
	summary,
	className,
}) => {
	const { baseCode, quoteCode, activeRate, changePercent } = summary;
	const baseMeta = CURRENCY_META[baseCode];
	const quoteMeta = CURRENCY_META[quoteCode];

	const formattedDate = dayjs(activeRate.effectiveDate).format("MMM DD, YYYY");
	const formattedChange =
		changePercent === null
			? "Initial rate"
			: `${changePercent >= 0 ? "+" : ""}${changePercent.toFixed(2)}% vs previous`;

	return (
		<div
			className={cn(
				"space-y-4 rounded-xl border border-border bg-card p-5",
				className,
			)}
		>
			<div className="flex items-center gap-3">
				<span className="block min-w-0 flex-1 truncate font-medium text-neutral text-xs">
					{baseCode} / {quoteCode}
				</span>
				<Badge>Active</Badge>
			</div>

			<div className="space-y-1">
				<h2 className="tabular-nums">
					{formatRateValue(activeRate.rate, quoteCode)}
				</h2>
				<span className="font-light text-neutral text-xs">
					1 {baseMeta.name} = {formatRateValue(activeRate.rate, quoteCode)} (
					{quoteMeta.name})
				</span>
			</div>

			<hr className="border-border" />

			<div className="flex justify-between gap-x-3">
				<span
					className={cn(
						"font-light text-xs tabular-nums",
						changePercent === null
							? "text-neutral"
							: changePercent >= 0
								? "text-primary"
								: "text-error",
					)}
				>
					{formattedChange}
				</span>
				<span className="font-light text-neutral text-xs">{formattedDate}</span>
			</div>
		</div>
	);
};
