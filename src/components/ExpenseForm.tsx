import { type FormEvent, useState } from "react";
import { parseAmount } from "../lib/money";
import type { Expense, Person } from "../lib/types";

interface Props {
  people: Person[];
  onAdd: (expense: Omit<Expense, "id">) => void;
}

export function ExpenseForm({ people, onAdd }: Props) {
  const [description, setDescription] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [payer, setPayer] = useState("");
  const [excluded, setExcluded] = useState<Set<string>>(new Set());

  const amount = parseAmount(amountInput);
  const paidBy = people.some((p) => p.id === payer) ? payer : (people[0]?.id ?? "");
  const splitBetween = people.filter((p) => !excluded.has(p.id)).map((p) => p.id);
  const valid = description.trim() !== "" && amount !== null && splitBetween.length > 0;

  function toggle(id: string) {
    const next = new Set(excluded);
    if (!next.delete(id)) next.add(id);
    setExcluded(next);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    onAdd({ description: description.trim(), amount, paidBy, splitBetween });
    setDescription("");
    setAmountInput("");
    setExcluded(new Set());
  }

  if (people.length < 2) return <p className="muted">Add at least two people to get started.</p>;

  return (
    <form className="stack" onSubmit={submit}>
      <div className="row">
        <input
          aria-label="Description"
          placeholder="Dinner, taxi, …"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          aria-label="Amount"
          className="amount"
          inputMode="decimal"
          placeholder="0.00"
          value={amountInput}
          onChange={(e) => setAmountInput(e.target.value)}
        />
      </div>
      <label>
        Paid by{" "}
        <select value={paidBy} onChange={(e) => setPayer(e.target.value)}>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>Split equally between</legend>
        {people.map((person) => (
          <label key={person.id}>
            <input
              type="checkbox"
              checked={!excluded.has(person.id)}
              onChange={() => toggle(person.id)}
            />{" "}
            {person.name}
          </label>
        ))}
      </fieldset>
      <button type="submit" disabled={!valid}>
        Add expense
      </button>
    </form>
  );
}
