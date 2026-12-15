import { type FormEvent, useState } from "react";
import { formatCents, parseAmount } from "../lib/money";
import { computeBalances, settle } from "../lib/settle";
import type { Expense, Payment, Person, Transfer } from "../lib/types";

interface Props {
  people: Person[];
  expenses: Expense[];
  payments: Payment[];
  personName: (id: string) => string;
  onRecordPayment: (payment: Omit<Payment, "id">) => void;
}

export function Summary({ people, expenses, payments, personName, onRecordPayment }: Props) {
  const balances = computeBalances(people, expenses, payments);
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
            <TransferRow
              key={`${t.from}-${t.to}`}
              transfer={t}
              owed={-(balances.get(t.from) ?? 0)}
              personName={personName}
              onRecordPayment={onRecordPayment}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

interface TransferRowProps {
  transfer: Transfer;
  /** Everything the payer still owes, so a payment can't be more than that. */
  owed: number;
  personName: (id: string) => string;
  onRecordPayment: (payment: Omit<Payment, "id">) => void;
}

function TransferRow({ transfer, owed, personName, onRecordPayment }: TransferRowProps) {
  const [amountInput, setAmountInput] = useState<string | null>(null);
  const amount = amountInput === null ? null : parseAmount(amountInput);
  const valid = amount !== null && amount <= owed;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    onRecordPayment({ from: transfer.from, to: transfer.to, amount });
    setAmountInput(null);
  }

  return (
    <li>
      <div>
        {personName(transfer.from)} pays {personName(transfer.to)}
      </div>
      {amountInput === null ? (
        <>
          <span>{formatCents(transfer.amount)}</span>
          <button
            type="button"
            className="link"
            onClick={() => setAmountInput(formatCents(transfer.amount))}
          >
            Mark paid
          </button>
        </>
      ) : (
        <form className="row" onSubmit={submit}>
          <input
            aria-label="Amount paid"
            className="amount"
            inputMode="decimal"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            autoFocus
          />
          <button type="submit" disabled={!valid}>
            Save
          </button>
          <button type="button" className="link" onClick={() => setAmountInput(null)}>
            Cancel
          </button>
        </form>
      )}
    </li>
  );
}
