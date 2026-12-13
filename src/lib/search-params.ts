// Next.js types a page's searchParams values as `string | string[] |
// undefined` at runtime — a hand-edited or mangled link like
// `?styles=a&styles=b` arrives as an array, and calling `.split()` or
// `.trim()` on it throws, turning a bad URL into a 500. Pages that read
// params as plain strings run them through this first: take the first
// value if there are several, and treat anything else as absent.
export function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return typeof value === "string" ? value : undefined;
}
