export const todayIn = (timeZone: string) =>
	new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
