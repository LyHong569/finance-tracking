import { IconEdit, IconReceipt, IconTrash } from "@tabler/icons-react";
import dayjs from "dayjs";
import type React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

import { formatRateValue } from "../constants";
import type { IExchangeRateItem } from "../interface";

export interface IExchangeRateTableProps {
	rates: IExchangeRateItem[];
	activeRateIds: Set<string>;
	onEdit: (rate: IExchangeRateItem) => void;
	onDelete: (rate: IExchangeRateItem) => void;
}

export const ExchangeRateTable: React.FC<IExchangeRateTableProps> = ({
	rates,
	activeRateIds,
	onEdit,
	onDelete,
}) => {
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead className="w-45">Pair</TableHead>
					<TableHead className="w-40">Rate</TableHead>
					<TableHead className="w-45">Source</TableHead>
					<TableHead className="w-45">Effective Date</TableHead>
					<TableHead className="w-40">Status</TableHead>
					<TableHead className="w-40 text-right">Action</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{rates.length > 0 ? (
					rates.map((item) => {
						const isActive = activeRateIds.has(item.id);
						const formattedDate = dayjs(item.effectiveDate).format(
							"MMM DD, YYYY",
						);

						return (
							<TableRow key={item.id} className="group">
								<TableCell>
									<span className="font-medium text-foreground text-sm leading-tight">
										{item.baseCode} / {item.quoteCode}
									</span>
								</TableCell>

								<TableCell>
									<span className="font-medium text-foreground text-sm tabular-nums leading-tight">
										{formatRateValue(item.rate, item.quoteCode)}
									</span>
								</TableCell>

								<TableCell>
									<span className="font-light text-foreground text-sm leading-tight">
										{item.source}
									</span>
								</TableCell>

								<TableCell>
									<span className="font-light text-foreground text-sm leading-tight">
										{formattedDate}
									</span>
								</TableCell>

								<TableCell>
									<Badge variant={isActive ? "default" : "secondary"}>
										{isActive ? "Active" : "Historical"}
									</Badge>
								</TableCell>

								<TableCell className="flex items-center justify-end pr-4">
									<Button
										type="button"
										variant="ghost"
										size="icon"
										onClick={() => onEdit(item)}
										className="size-8 text-neutral opacity-60 transition-opacity hover:text-foreground group-hover:opacity-100"
									>
										<IconEdit className="size-4" />
										<span className="sr-only">Edit</span>
									</Button>
									<Button
										type="button"
										variant="ghost"
										size="icon"
										onClick={() => onDelete(item)}
										className="size-8 text-neutral opacity-60 transition-opacity hover:text-destructive group-hover:opacity-100"
									>
										<IconTrash className="size-4" />
										<span className="sr-only">Remove</span>
									</Button>
								</TableCell>
							</TableRow>
						);
					})
				) : (
					<TableRow>
						<TableCell colSpan={6} className="h-44 text-center">
							<div className="flex flex-col items-center justify-center gap-2 text-neutral">
								<IconReceipt className="size-8 text-neutral/50" />
								<p className="font-medium text-sm">No exchange rates found</p>
							</div>
						</TableCell>
					</TableRow>
				)}
			</TableBody>
		</Table>
	);
};
