import { useEffect, useState } from "react";
import { ExpenseForm } from "./components/ExpenseForm";
import { ExpenseList } from "./components/ExpenseList";
import { PaymentList } from "./components/PaymentList";
import { PeoplePanel } from "./components/PeoplePanel";
import { Summary } from "./components/Summary";
import { loadPayments, loadTab, savePayments, saveTab } from "./lib/storage";

export function App() {
  const [{ people, expenses }, setTab] = useState(loadTab);
  const [payments, setPayments] = useState(loadPayments);
  useEffect(() => savePayments(payments), [payments]);

  useEffect(() => saveTab({ people, expenses }), [people, expenses]);

  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? "Unknown";
  const lockedIds = new Set(expenses.flatMap((e) => [e.paidBy, ...e.splitBetween]));

  return (
    <main>
      <h1>tab-split</h1>
      <PeoplePanel
        people={people}
        lockedIds={lockedIds}
        onAdd={(name) => setTab({ expenses, people: [...people, { id: crypto.randomUUID(), name }] })}
        onRemove={(id) => setTab({ expenses, people: people.filter((p) => p.id !== id) })}
      />
      <section>
        <h2>Expenses</h2>
        <ExpenseForm
          people={people}
          onAdd={(expense) =>
            setTab({ people, expenses: [...expenses, { ...expense, id: crypto.randomUUID() }] })
          }
        />
        <ExpenseList
          expenses={expenses}
          personName={nameOf}
          onRemove={(id) => setTab({ people, expenses: expenses.filter((e) => e.id !== id) })}
        />
      </section>
      {people.length > 0 && (
        <Summary
          people={people}
          expenses={expenses}
          payments={payments}
          personName={nameOf}
          onRecordPayment={(payment) =>
            setPayments([...payments, { ...payment, id: crypto.randomUUID() }])
          }
        />
      )}
      {payments.length > 0 && (
        <PaymentList
          payments={payments}
          personName={nameOf}
          onRemove={(id) => setPayments(payments.filter((p) => p.id !== id))}
        />
      )}
    </main>
  );
}
