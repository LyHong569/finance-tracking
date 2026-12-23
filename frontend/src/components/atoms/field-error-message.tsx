export const FieldErrorMessage: React.FC<{ error?: unknown }> = ({ error }) => {
	if (!error) return null;

	const message =
		typeof error === "string"
			? error
			: typeof error === "object" && error !== null && "message" in error
				? String((error as { message?: unknown }).message)
				: "Invalid value";

	return (
		<small className="mt-1 font-medium text-red-600 dark:text-red-400">
			{message}
		</small>
	);
};
