import type { Expense, Payment, Person, Transfer } from "./types";

/**
 * Net position per person in cents.
 * Positive means they are owed money, negative means they owe.
 * Payments already made move money from the payer to the receiver,
 * so they bring both sides closer to zero.
 */
export function computeBalances(
  people: Person[],
  expenses: Expense[],
  payments: Payment[] = [],
): Map<string, number> {
  const balances = new Map(people.map((person) => [person.id, 0]));
  const add = (id: string, cents: number) => balances.set(id, (balances.get(id) ?? 0) + cents);

  for (const expense of expenses) {
    const share = Math.round(expense.amount / expense.splitBetween.length);
    add(expense.paidBy, expense.amount);
    for (const id of expense.splitBetween) add(id, -share);
  }

  for (const payment of payments) {
    add(payment.from, payment.amount);
    add(payment.to, -payment.amount);
  }

  return balances;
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
