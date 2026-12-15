import { formatCents } from "../lib/money";
import type { Expense } from "../lib/types";

interface Props {
  expenses: Expense[];
  personName: (id: string) => string;
  onRemove: (id: string) => void;
}

export function ExpenseList({ expenses, personName, onRemove }: Props) {
  return (
    <ul className="list">
      {expenses.map((expense) => (
        <li key={expense.id}>
          <div>
            <strong>{expense.description}</strong>
            <div className="muted">
              {personName(expense.paidBy)} paid, split between{" "}
              {expense.splitBetween.map(personName).join(", ")}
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
