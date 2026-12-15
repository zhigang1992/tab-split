/** Parses user input like "12", "12.5" or "12.50" into cents. Returns null if invalid. */
export function parseAmount(input: string): number | null {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return cents > 0 && Number.isSafeInteger(cents) ? cents : null;
}

/** Most shares one person can have. */
export const MAX_SHARES = 1000;

/** Parses a whole number of shares from 0 to MAX_SHARES; empty is 0. Returns null if invalid. */
export function parseShares(input: string): number | null {
  const text = input.trim();
  if (text === "") return 0;
  return /^\d+$/.test(text) && Number(text) <= MAX_SHARES ? Number(text) : null;
}

/** What a shares input shows until the user changes it. */
export const DEFAULT_SHARES = "1";

/** Shares per person id, leaving out zeros. Null if any input isn't a whole number. */
export function readShares(ids: string[], inputs: Record<string, string>) {
  const values: Record<string, number> = {};
  for (const id of ids) {
    const shares = parseShares(inputs[id] ?? DEFAULT_SHARES);
    if (shares === null) return null;
    if (shares > 0) values[id] = shares;
  }
  return values;
}

export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  return `${sign}$${(Math.abs(cents) / 100).toFixed(2)}`;
}
