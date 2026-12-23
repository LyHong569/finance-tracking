import type React from "react";
import { useMemo } from "react";
import { Label, Pie, PieChart } from "recharts";

import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

import type { ExpenseBreakdownItem } from "../interface";

const SLICE_COLORS = [
	"var(--chart-1)",
	"var(--chart-2)",
	"var(--chart-4)",
	"var(--error)",
];
const OTHER_SLICE_COLOR = "var(--chart-5)";

interface GroupedSlice extends ExpenseBreakdownItem {
	percentage: number;
	fill: string;
}

interface OverviewExpenseBreakdownChartProps {
	data: ExpenseBreakdownItem[];
	maxCategories?: number;
	periodLabel?: string;
	className?: string;
}

export const OverviewExpenseBreakdownChart: React.FC<
	OverviewExpenseBreakdownChartProps
> = ({
	data,
	maxCategories = 4,
	periodLabel = "December by category",
	className,
}) => {
	const { slices, total, chartConfig } = useMemo(() => {
		const sorted = [...data].sort((a, b) => b.amount - a.amount);
		const sum = sorted.reduce((acc, item) => acc + item.amount, 0);
		const topItems = sorted.slice(0, maxCategories);
		const remainingItems = sorted.slice(maxCategories);

		const grouped: GroupedSlice[] = topItems.map((item, index) => ({
			...item,
			percentage: sum > 0 ? Math.round((item.amount / sum) * 100) : 0,
			fill: SLICE_COLORS[index % SLICE_COLORS.length],
		}));

		if (remainingItems.length > 0) {
			const otherAmount = remainingItems.reduce(
				(acc, item) => acc + item.amount,
				0,
			);
			const topPercentageSum = grouped.reduce(
				(acc, item) => acc + item.percentage,
				0,
			);
			grouped.push({
				key: "other",
				category:
					remainingItems.length === 1
						? remainingItems[0].category
						: `Other (${remainingItems.length})`,
				amount: Math.round(otherAmount * 100) / 100,
				percentage: Math.max(0, 100 - topPercentageSum),
				fill: OTHER_SLICE_COLOR,
			});
		}

		const config: ChartConfig = {
			amount: { label: "Spent" },
		};
		for (const slice of grouped) {
			config[slice.key] = {
				label: slice.category,
				color: slice.fill,
			};
		}

		return { slices: grouped, total: sum, chartConfig: config };
	}, [data, maxCategories]);

	const roundedTotal = Math.round(total);

	return (
		<div
			className={cn(
				"flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6",
				className,
			)}
		>
			<div className="flex items-center justify-between gap-2">
				<div>
					<h4>Expense Breakdown</h4>
					<p className="mt-0.5 text-neutral text-sm">{periodLabel}</p>
				</div>
				<span className="font-semibold text-foreground text-sm tabular-nums">
					${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
				</span>
			</div>

			<ChartContainer
				config={chartConfig}
				className="mx-auto aspect-square max-h-47.5 w-full"
			>
				<PieChart>
					<ChartTooltip
						cursor={false}
						content={
							<ChartTooltipContent
								hideLabel
								className="bg-card"
								formatter={(value, _name, item) => (
									<div className="flex w-full items-center justify-between gap-4">
										<span className="text-muted-foreground">
											{item.payload.category}
										</span>
										<span className="font-medium font-mono text-foreground tabular-nums">
											${Number(value).toLocaleString()}
										</span>
									</div>
								)}
							/>
						}
					/>
					<Pie
						data={slices}
						dataKey="amount"
						nameKey="key"
						innerRadius={56}
						outerRadius={82}
						strokeWidth={0}
						startAngle={90}
						endAngle={-270}
					>
						<Label
							content={({ viewBox }) => {
								if (viewBox && "cx" in viewBox && "cy" in viewBox) {
									return (
										<text
											x={viewBox.cx}
											y={viewBox.cy}
											textAnchor="middle"
											dominantBaseline="middle"
										>
											<tspan
												x={viewBox.cx}
												y={viewBox.cy}
												className="fill-foreground font-bold text-xl tabular-nums"
											>
												${roundedTotal.toLocaleString()}
											</tspan>
											<tspan
												x={viewBox.cx}
												y={(viewBox.cy || 0) + 20}
												className="fill-muted-foreground text-xs"
											>
												Spent
											</tspan>
										</text>
									);
								}
								return null;
							}}
						/>
					</Pie>
				</PieChart>
			</ChartContainer>

			<div className="space-y-2.5">
				{slices.map((item) => (
					<div
						key={item.key}
						className="flex items-center justify-between gap-3 text-sm"
					>
						<div className="flex min-w-0 items-center gap-2">
							<span
								className="size-2.5 shrink-0 rounded-full"
								style={{ backgroundColor: item.fill }}
							/>
							<span className="truncate text-foreground">{item.category}</span>
						</div>
						<span className="shrink-0 text-neutral tabular-nums">
							{item.percentage}% · ${Math.round(item.amount).toLocaleString()}
						</span>
					</div>
				))}
			</div>
		</div>
	);
};
