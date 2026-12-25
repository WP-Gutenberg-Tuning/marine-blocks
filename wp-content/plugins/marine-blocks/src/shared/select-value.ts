export function selectControlValue(
	value: string | undefined,
	options: ReadonlyArray<{ value: string }>,
	fallback: string
): string {
	if (value && options.some((option) => option.value === value)) {
		return value;
	}
	if (options.some((option) => option.value === fallback)) {
		return fallback;
	}
	return options[0] ? options[0].value : '';
}