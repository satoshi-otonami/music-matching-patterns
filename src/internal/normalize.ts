/**
 * Lowercase, trim, and drop empty / duplicate labels so that genre and mood
 * comparisons are case-insensitive and set-like.
 *
 * "City Pop" and "city pop " collapse to the same token; empties are removed.
 */
export function normalizeLabels(labels: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of labels) {
    const value = raw.trim().toLowerCase();
    if (value.length === 0 || seen.has(value)) continue;
    seen.add(value);
    out.push(value);
  }
  return out;
}
