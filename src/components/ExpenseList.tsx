import { formatCents } from "../lib/money";
import type { Expense } from "../lib/types";

interface Props {
  expenses: Expense[];
  nameOf: (id: string) => string;
  onRemove: (id: string) => void;
}

export function ExpenseList({ expenses, nameOf, onRemove }: Props) {
  return (
    <ul className="list">
      {expenses.map((expense) => (
        <li key={expense.id}>
          <div>
            <strong>{expense.description}</strong>
            <div className="muted">
              {nameOf(expense.paidBy)} paid, split between{" "}
              {expense.splitBetween.map(nameOf).join(", ")}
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
