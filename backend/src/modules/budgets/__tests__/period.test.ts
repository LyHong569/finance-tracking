import { describe, expect, test } from "bun:test";
import {
	getBudgetHistoryWindows,
	getCurrentBudgetWindow,
} from "../budgets.period";

describe("getCurrentBudgetWindow", () => {
	test("monthly ongoing budget computes current calendar month", () => {
		const win = getCurrentBudgetWindow(
			{ period: "monthly", startDate: "2026-09-01", endDate: null },
			"2026-12-25",
		);
		expect(win).toEqual({
			bucketStart: "2026-12-01",
			start: "2026-12-01",
			end: "2026-12-31",
			label: "Dec 2026",
			isCurrent: true,
		});
	});

	test("weekly ongoing budget computes Monday-Sunday ISO week", () => {
		const win = getCurrentBudgetWindow(
			{ period: "weekly", startDate: "2026-11-01", endDate: null },
			"2026-12-25", // Friday
		);
		expect(win).toEqual({
			bucketStart: "2026-12-21",
			start: "2026-12-21",
			end: "2026-12-27",
			label: "Dec 21 – Dec 27, 2026",
			isCurrent: true,
		});
	});

	test("yearly ongoing budget computes Jan 1 - Dec 31", () => {
		const win = getCurrentBudgetWindow(
			{ period: "yearly", startDate: "2026-01-01", endDate: null },
			"2026-12-25",
		);
		expect(win).toEqual({
			bucketStart: "2026-01-01",
			start: "2026-01-01",
			end: "2026-12-31",
			label: "2026",
			isCurrent: true,
		});
	});

	test("clamps first partial month to budget startDate", () => {
		const win = getCurrentBudgetWindow(
			{ period: "monthly", startDate: "2026-12-10", endDate: null },
			"2026-12-25",
		);
		expect(win.bucketStart).toBe("2026-12-01");
		expect(win.start).toBe("2026-12-10");
		expect(win.end).toBe("2026-12-31");
		expect(win.isCurrent).toBe(true);
	});

	test("expired recurring budget returns its final window with isCurrent=false", () => {
		const win = getCurrentBudgetWindow(
			{ period: "monthly", startDate: "2026-09-01", endDate: "2026-11-20" },
			"2026-12-25",
		);
		expect(win).toEqual({
			bucketStart: "2026-11-01",
			start: "2026-11-01",
			end: "2026-11-20",
			label: "Nov 2026",
			isCurrent: false,
		});
	});

	test("custom budget returns exact startDate and endDate", () => {
		const win = getCurrentBudgetWindow(
			{ period: "custom", startDate: "2026-12-15", endDate: "2026-12-31" },
			"2026-12-25",
		);
		expect(win).toEqual({
			bucketStart: "2026-12-15",
			start: "2026-12-15",
			end: "2026-12-31",
			label: "Dec 15 – Dec 31, 2026",
			isCurrent: true,
		});
	});
});

describe("getBudgetHistoryWindows", () => {
	test("monthly budget walks backwards newest-first down to startDate", () => {
		const windows = getBudgetHistoryWindows(
			{ period: "monthly", startDate: "2026-10-15", endDate: null },
			"2026-12-25",
			12,
		);
		expect(windows).toEqual([
			{
				bucketStart: "2026-12-01",
				start: "2026-12-01",
				end: "2026-12-31",
				label: "Dec 2026",
				isCurrent: true,
			},
			{
				bucketStart: "2026-11-01",
				start: "2026-11-01",
				end: "2026-11-30",
				label: "Nov 2026",
				isCurrent: false,
			},
			{
				bucketStart: "2026-10-01",
				start: "2026-10-15",
				end: "2026-10-31",
				label: "Oct 2026",
				isCurrent: false,
			},
		]);
	});

	test("respects limit parameter", () => {
		const windows = getBudgetHistoryWindows(
			{ period: "monthly", startDate: "2025-01-01", endDate: null },
			"2026-12-25",
			3,
		);
		expect(windows.map((w) => w.label)).toEqual([
			"Dec 2026",
			"Nov 2026",
			"Oct 2026",
		]);
	});

	test("custom budget returns single entry", () => {
		const windows = getBudgetHistoryWindows(
			{ period: "custom", startDate: "2026-11-10", endDate: "2026-11-15" },
			"2026-12-25",
		);
		expect(windows).toHaveLength(1);
		expect(windows[0]?.isCurrent).toBe(false);
	});
});
