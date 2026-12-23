import type React from "react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import type { CashflowRange, CashflowTrendPoint } from "../interface";

const chartConfig = {
	income: {
		label: "Income",
		color: "var(--primary)",
	},
	expense: {
		label: "Expense",
		color: "var(--error)",
	},
} satisfies ChartConfig;

const RANGE_OPTIONS: Record<
	CashflowRange,
	{ label: string; subtitle: string }
> = {
	"4w": {
		label: "4 Weeks",
		subtitle: "4-week cashflow trend in USD equivalent",
	},
	"6m": {
		label: "6 Months",
		subtitle: "6-month cashflow trend in USD equivalent",
	},
	"1y": {
		label: "1 Year",
		subtitle: "12-month cashflow trend in USD equivalent",
	},
};

interface OverviewIncomeExpenseChartProps {
	dataByRange: Record<CashflowRange, CashflowTrendPoint[]>;
	defaultRange?: CashflowRange;
	className?: string;
}

const formatYAxisTick = (value: number) => {
	if (value === 0) return "$0";
	if (value < 1000) return `$${value}`;
	const inK = value / 1000;
	return `$${Number.isInteger(inK) ? inK : inK.toFixed(1)}k`;
};

export const OverviewIncomeExpenseChart: React.FC<
	OverviewIncomeExpenseChartProps
> = ({ dataByRange, defaultRange = "6m", className }) => {
	const [range, setRange] = useState<CashflowRange>(defaultRange);
	const data = dataByRange[range];

	const { maxDomain, ticks } = useMemo(() => {
		const peak = Math.max(
			...data.flatMap((point) => [point.income, point.expense]),
			1000,
		);
		const step = peak <= 2000 ? 500 : 1500;
		const ceiling = Math.ceil(peak / step) * step;
		const tickCount = Math.max(Math.round(ceiling / step), 1);
		return {
			maxDomain: ceiling,
			ticks: Array.from({ length: tickCount + 1 }, (_, i) => i * step),
		};
	}, [data]);

	const currentLabels = useMemo(
		() =>
			new Set(
				data.filter((point) => point.isCurrent).map((point) => point.label),
			),
		[data],
	);

	return (
		<div
			className={cn(
				"flex flex-col justify-between gap-6 rounded-xl border border-border bg-card p-6",
				className,
			)}
		>
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<h4>Income vs. Expense</h4>
					<p className="mt-0.5 text-neutral text-sm">
						{RANGE_OPTIONS[range].subtitle}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-4">
					<div className="flex items-center gap-4 text-sm">
						<div className="flex items-center gap-1.5">
							<span className="size-2.5 rounded-full bg-primary" />
							<span className="text-foreground">Income</span>
						</div>
						<div className="flex items-center gap-1.5">
							<span className="size-2.5 rounded-full bg-error" />
							<span className="text-foreground">Expense</span>
						</div>
					</div>

					<Select
						value={range}
						onValueChange={(value) => {
							if (value) setRange(value as CashflowRange);
						}}
					>
						<SelectTrigger size="sm" className="min-w-28 bg-background">
							<SelectValue>{RANGE_OPTIONS[range].label}</SelectValue>
						</SelectTrigger>
						<SelectContent align="end">
							{(Object.keys(RANGE_OPTIONS) as CashflowRange[]).map((key) => (
								<SelectItem key={key} value={key}>
									{RANGE_OPTIONS[key].label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			</div>

			<ChartContainer config={chartConfig} className="my-auto h-65 w-full">
				<BarChart
					accessibilityLayer
					data={data}
					barGap={range === "1y" ? 3 : 6}
					margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
				>
					<CartesianGrid
						vertical={false}
						strokeDasharray="3 3"
						stroke="var(--border)"
					/>
					<YAxis
						domain={[0, maxDomain]}
						ticks={ticks}
						tickFormatter={formatYAxisTick}
						tickLine={false}
						axisLine={false}
						tickMargin={8}
					/>
					<XAxis
						dataKey="label"
						tickLine={false}
						axisLine={{ stroke: "var(--border)" }}
						tickMargin={10}
						tick={({ x, y, payload }) => {
							const isCurrent = currentLabels.has(String(payload.value));
							return (
								<text
									x={x}
									y={Number(y) + 12}
									textAnchor="middle"
									className={
										isCurrent
											? "fill-foreground font-semibold text-xs"
											: "fill-muted-foreground text-xs"
									}
								>
									{payload.value}
								</text>
							);
						}}
					/>
					<ChartTooltip
						cursor={{ fill: "var(--muted)", opacity: 0.5 }}
						content={
							<ChartTooltipContent
								indicator="dot"
								className="bg-card"
								formatter={(value, name) => (
									<div className="flex w-full items-center justify-between gap-4">
										<span className="text-muted-foreground capitalize">
											{String(name)}
										</span>
										<span className="font-medium font-mono text-foreground tabular-nums">
											${Number(value).toLocaleString()}
										</span>
									</div>
								)}
							/>
						}
					/>
					<Bar
						dataKey="income"
						fill="var(--color-income)"
						radius={[4, 4, 4, 4]}
						maxBarSize={range === "1y" ? 16 : 26}
					/>
					<Bar
						dataKey="expense"
						fill="var(--color-expense)"
						radius={[4, 4, 4, 4]}
						maxBarSize={range === "1y" ? 16 : 26}
					/>
				</BarChart>
			</ChartContainer>
		</div>
	);
};
