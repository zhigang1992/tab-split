import { useState } from "react";
import { ExpenseForm } from "./components/ExpenseForm";
import { ExpenseList } from "./components/ExpenseList";
import { PeoplePanel } from "./components/PeoplePanel";
import { Summary } from "./components/Summary";
import type { Expense, Person } from "./lib/types";

export function App() {
  const [people, setPeople] = useState<Person[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? "Unknown";
  const lockedIds = new Set(expenses.flatMap((e) => [e.paidBy, ...e.splitBetween]));

  return (
    <main>
      <h1>tab-split</h1>
      <PeoplePanel
        people={people}
        lockedIds={lockedIds}
        onAdd={(name) => setPeople([...people, { id: crypto.randomUUID(), name }])}
        onRemove={(id) => setPeople(people.filter((p) => p.id !== id))}
      />
      <section>
        <h2>Expenses</h2>
        <ExpenseForm
          people={people}
          onAdd={(expense) => setExpenses([...expenses, { ...expense, id: crypto.randomUUID() }])}
        />
        <ExpenseList
          expenses={expenses}
          nameOf={nameOf}
          onRemove={(id) => setExpenses(expenses.filter((e) => e.id !== id))}
        />
      </section>
      {people.length > 0 && <Summary people={people} expenses={expenses} nameOf={nameOf} />}
    </main>
  );
}
