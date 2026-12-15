import { formatCents } from "../lib/money";
import type { Expense } from "../lib/types";

interface Props {
  expenses: Expense[];
  nameOf: (id: string) => string;
  onRemove: (id: string) => void;
}

function describeSplit({ splitBetween, split }: Expense, nameOf: (id: string) => string) {
  if (!split) return `split equally between ${splitBetween.map(nameOf).join(", ")}`;
  const exact = split.mode === "exact";
  const parts = Object.entries(split.values).map(
    ([id, value]) => `${nameOf(id)} ${exact ? formatCents(value) : value}`,
  );
  return `split ${exact ? "by exact amounts" : "by shares"}: ${parts.join(", ")}`;
}

export function ExpenseList({ expenses, nameOf, onRemove }: Props) {
  return (
    <ul className="list">
      {expenses.map((expense) => (
        <li key={expense.id}>
          <div>
            <strong>{expense.description}</strong>
            <div className="muted">
              {nameOf(expense.paidBy)} paid, {describeSplit(expense, nameOf)}
            </div>
          </div>
          <span>{formatCents(expense.amount)}</span>
          <button
            type="button"
            className="link"
            aria-label={`Remove ${expense.description}`}
            onClick={() => onRemove(expense.id)}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
