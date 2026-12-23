/** A row id from the address, or null when it cannot be one. The database column holds 32-bit integers; more is an error there. */
export function rowId(s: string): number | null {
  const n = /^\d{1,10}$/.test(s) ? Number(s) : 0;
  return n >= 1 && n <= 2147483647 ? n : null;
}
