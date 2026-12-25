import { IconArrowRight, IconArrowsRightLeft } from "@tabler/icons-react";
import { cn } from "cn";
import type React from "react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TCurrencyCode } from "@/types/interface";

import { formatRateValue } from "../constants";

export interface IExchangeRateConverterProps {
	getActiveRate: (from: TCurrencyCode, to: TCurrencyCode) => number | null;
	className?: string;
}

export const ExchangeRateConverter: React.FC<IExchangeRateConverterProps> = ({
	getActiveRate,
	className,
}) => {
	const amountId = useId();
	const convertedId = useId();

	const [fromCode, setFromCode] = useState<TCurrencyCode>("USD");
	const [toCode, setToCode] = useState<TCurrencyCode>("KHR");
	const [amountInput, setAmountInput] = useState("100");

	const activeRate = getActiveRate(fromCode, toCode);
	const numericAmount = Number.parseFloat(amountInput);
	const convertedValue =
		activeRate !== null && !Number.isNaN(numericAmount) && numericAmount >= 0
			? (numericAmount * activeRate).toLocaleString("en-US", {
					minimumFractionDigits: 2,
					maximumFractionDigits: toCode === "USD" ? 4 : 2,
				})
			: "";

	const handleSwap = () => {
		setFromCode(toCode);
		setToCode(fromCode);
	};

	return (
		<div
			className={cn(
				"space-y-4 rounded-xl border border-border bg-card p-5",
				className,
			)}
		>
			<div className="flex items-center justify-between gap-2">
				<div>
					<h3 className="tracking-tight">Quick Converter</h3>
					<span className="text-neutral text-xs tabular-nums">
						{activeRate !== null
							? `Preview at active rate (1 ${fromCode} = ${formatRateValue(activeRate, toCode)})`
							: `No active rate configured for ${fromCode} / ${toCode}`}
					</span>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="icon"
					aria-label="Swap currencies"
					onClick={handleSwap}
					className="text-primary hover:text-primary/80"
				>
					<IconArrowsRightLeft className="size-5" />
				</Button>
			</div>

			<div className="flex items-end justify-between gap-3">
				<div className="flex w-full flex-col gap-y-1">
					<label htmlFor={amountId} className="text-neutral text-sm">
						Amount ({fromCode})
					</label>
					<Input
						id={amountId}
						type="number"
						min="0"
						step="any"
						placeholder="0.00"
						value={amountInput}
						onChange={(e) => setAmountInput(e.target.value)}
						className="bg-background tabular-nums"
					/>
				</div>

				<IconArrowRight
					className="mb-2 size-5 shrink-0 text-neutral"
					stroke={2}
				/>

				<div className="flex w-full flex-col gap-y-1">
					<label htmlFor={convertedId} className="text-neutral text-sm">
						Converted ({toCode})
					</label>
					<Input
						id={convertedId}
						value={convertedValue}
						placeholder="0.00"
						readOnly
						disabled
						className="bg-muted tabular-nums"
					/>
				</div>
			</div>
		</div>
	);
};
