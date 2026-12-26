import { cn } from "cn";
import dayjs from "dayjs";
import { CalendarIcon } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
	value?: string;
	onValueChange?: (val: string) => void;
	placeholder?: string;
	className?: string;
	hasError?: boolean;
	disabled?: boolean;
	captionLayout?: "label" | "dropdown" | "dropdown-months" | "dropdown-years";
	disableFuture?: boolean;
}

export const DatePicker: React.FC<DatePickerProps> = ({
	value,
	onValueChange,
	placeholder = "Pick a date",
	className,
	hasError,
	disabled,
	captionLayout = "label",
	disableFuture = false,
}) => {
	const [isOpen, setIsOpen] = React.useState(false);

	const selectedDate = React.useMemo(() => {
		if (!value) return undefined;
		const parsed = dayjs(value);
		return parsed.isValid() ? parsed.toDate() : undefined;
	}, [value]);

	return (
		<Popover open={isOpen} onOpenChange={setIsOpen}>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant="outline"
						disabled={disabled}
						data-empty={!selectedDate}
						className={cn(
							"m-0 h-9 w-full justify-start text-left font-normal text-xs",
							!selectedDate && "text-muted-foreground",
							hasError && "border-red-500 ring-red-500/20",
							className,
						)}
					>
						<CalendarIcon className="mr-2 size-4 text-neutral" />
						{selectedDate ? (
							dayjs(selectedDate).format("MMM DD, YYYY")
						) : (
							<span>{placeholder}</span>
						)}
					</Button>
				}
			/>
			<PopoverContent className="w-auto p-0" align="center">
				<Calendar
					mode="single"
					captionLayout={captionLayout}
					selected={selectedDate}
					disabled={disableFuture ? { after: new Date() } : undefined}
					onSelect={(date) => {
						if (date) {
							onValueChange?.(dayjs(date).format("YYYY-MM-DD"));
						} else {
							onValueChange?.("");
						}
						setIsOpen(false);
					}}
					defaultMonth={selectedDate}
				/>
			</PopoverContent>
		</Popover>
	);
};
