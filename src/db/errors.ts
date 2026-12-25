/** The violated constraint's name if this is a duplicate-value error. */
export function uniqueViolation(error: unknown): string | null {
  // Drizzle wraps the driver's error and keeps the original as `cause`.
  const source = error instanceof Error && error.cause ? error.cause : error;
  if (typeof source !== "object" || source === null) return null;
  const { code, constraint } = source as { code?: string; constraint?: string };
  return code === "23505" ? (constraint ?? "") : null;
}
