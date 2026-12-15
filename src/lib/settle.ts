import type { Expense, Person, Transfer } from "./types";

/**
 * Net position per person in cents.
 * Positive means they are owed money, negative means they owe.
 */
export function computeBalances(people: Person[], expenses: Expense[]): Map<string, number> {
  const balances = new Map(people.map((person) => [person.id, 0]));
  const add = (id: string, cents: number) => balances.set(id, (balances.get(id) ?? 0) + cents);

  for (const expense of expenses) {
    add(expense.paidBy, expense.amount);
    for (const [id, cents] of owedFor(expense)) add(id, -cents);
  }

  return balances;
}

/** What each person in the split owes for one expense, in cents. */
function owedFor({ amount, splitBetween, split }: Expense): [string, number][] {
  if (split?.mode === "exact") return Object.entries(split.values);
  if (split?.mode === "shares") {
    const totalShares = Object.values(split.values).reduce((sum, shares) => sum + shares, 0);
    return Object.entries(split.values).map(([id, shares]) => [
      id,
      Math.round((amount * shares) / totalShares),
    ]);
  }
  const share = Math.round(amount / splitBetween.length);
  return splitBetween.map((id) => [id, share]);
}

/** Cents of the total not yet given to anyone. Negative when too much is given out. */
export function leftToAssign(total: number, values: Record<string, number>): number {
  return Object.values(values).reduce((left, cents) => left - cents, total);
}

/**
 * Turns balances into a short list of payments by repeatedly matching
 * the biggest debtor with the biggest creditor.
 */
export function settle(balances: Map<string, number>): Transfer[] {
  const byAmount = (a: { amount: number }, b: { amount: number }) => b.amount - a.amount;
  const entries = [...balances].map(([id, amount]) => ({ id, amount }));
  const creditors = entries.filter((e) => e.amount > 0).sort(byAmount);
  const debtors = entries
    .filter((e) => e.amount < 0)
    .map((e) => ({ id: e.id, amount: -e.amount }))
    .sort(byAmount);

  const transfers: Transfer[] = [];
  while (creditors.length > 0 && debtors.length > 0) {
    const creditor = creditors[0];
    const debtor = debtors[0];
    const amount = Math.min(creditor.amount, debtor.amount);
    transfers.push({ from: debtor.id, to: creditor.id, amount });

    creditor.amount -= amount;
    debtor.amount -= amount;
    if (creditor.amount === 0) creditors.shift();
    if (debtor.amount === 0) debtors.shift();
    creditors.sort(byAmount);
    debtors.sort(byAmount);
  }
  return transfers;
}
