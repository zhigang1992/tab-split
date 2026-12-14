import { formatCents } from "../lib/money";
import { computeBalances, settle } from "../lib/settle";
import type { Expense, Person } from "../lib/types";

interface Props {
  people: Person[];
  expenses: Expense[];
  nameOf: (id: string) => string;
}

export function Summary({ people, expenses, nameOf }: Props) {
  const balances = computeBalances(people, expenses);
  const transfers = settle(balances);

  return (
    <section>
      <h2>Balances</h2>
      <ul className="list">
        {people.map((person) => (
          <li key={person.id}>
            <div>{person.name}</div>
            <span>{formatCents(balances.get(person.id) ?? 0)}</span>
          </li>
        ))}
      </ul>
      <h2>Settle up</h2>
      {transfers.length === 0 ? (
        <p className="muted">All settled.</p>
      ) : (
        <ul className="list">
          {transfers.map((t) => (
            <li key={`${t.from}-${t.to}`}>
              <div>
                {nameOf(t.from)} pays {nameOf(t.to)}
              </div>
              <span>{formatCents(t.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
