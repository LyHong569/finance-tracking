const url = new URL(
	process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL ?? "",
);
if (!process.env.TEST_DATABASE_URL) url.pathname += "_test";

if (!url.pathname.endsWith("_test")) {
	throw new Error(
		`Refusing to test against non-test database "${url.pathname}"`,
	);
}

process.env.DATABASE_URL = url.toString();
