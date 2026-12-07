import { env } from "@/config/env";

// shortcut: console-backed logger; swap internals for pino if you need transports or redaction
type Level = "debug" | "info" | "warn" | "error";
type Fields = Record<string, unknown>;

const rank: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const minLevel: Level = { production: "info", development: "debug", test: "error" }[
	env.NODE_ENV
] as Level;

// JSON.stringify turns Error into {}; keep name/message/stack and walk the cause chain
const errorReplacer = (_key: string, value: unknown) =>
	value instanceof Error
		? { name: value.name, message: value.message, stack: value.stack, cause: value.cause }
		: value;

export const formatJson = (level: Level, msg: string, fields: Fields) =>
	JSON.stringify(
		{ time: new Date().toISOString(), level, msg, ...fields },
		errorReplacer,
	);

const write = (level: Level, msg: string, fields: Fields = {}) => {
	if (rank[level] < rank[minLevel]) return;
	const out = level === "error" ? console.error : console.log;

	if (env.NODE_ENV === "production") {
		out(formatJson(level, msg, fields));
	} else {
		out(`[${level.toUpperCase()}] ${msg}`, fields);
	}
};

export const logger = {
	debug: (msg: string, fields?: Fields) => write("debug", msg, fields),
	info: (msg: string, fields?: Fields) => write("info", msg, fields),
	warn: (msg: string, fields?: Fields) => write("warn", msg, fields),
	error: (msg: string, fields?: Fields) => write("error", msg, fields),
};
