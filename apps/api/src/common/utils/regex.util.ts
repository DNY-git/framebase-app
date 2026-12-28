/**
 * Escapes special regular-expression metacharacters in user-supplied search
 * strings so MongoDB `$regex` filters treat them as literal substrings.
 */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
