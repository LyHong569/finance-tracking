import { expect, test } from "bun:test";

import { formatJson } from "../logger";

test("errors keep message, stack and cause in JSON logs", () => {
	const err = new Error("outer", { cause: new Error("db down") });
	const line = JSON.parse(formatJson("error", "boom", { err }));

	expect(line.level).toBe("error");
	expect(line.err.message).toBe("outer");
	expect(line.err.stack).toContain("Error: outer");
	expect(line.err.cause.message).toBe("db down");
});
