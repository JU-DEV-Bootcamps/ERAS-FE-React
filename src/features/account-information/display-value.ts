/** A profile value as the page shows it: the value, or the empty mark when it is missing or blank (AC-6). */
export function displayValue(
  value: string | null | undefined,
  empty: string
): string {
  const text = value?.trim();
  return text ? text : empty;
}
