import { type FormEvent, useState } from "react";
import { DEFAULT_SHARES, MAX_SHARES, parseAmount, readShares } from "../lib/money";
import type { Expense, Person, Split } from "../lib/types";

interface Props {
  people: Person[];
  onAdd: (expense: Omit<Expense, "id">) => void;
}

type Mode = "equal" | Split["mode"];

export function ExpenseForm({ people, onAdd }: Props) {
  const [description, setDescription] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [payer, setPayer] = useState("");
  const [mode, setMode] = useState<Mode>("equal");
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [shareInputs, setShareInputs] = useState<Record<string, string>>({});

  const amount = parseAmount(amountInput);
  const paidBy = people.some((p) => p.id === payer) ? payer : (people[0]?.id ?? "");
  const ids = people.map((p) => p.id);
  const values = mode === "shares" ? readShares(ids, shareInputs) : null;
  const splitBetween =
    mode === "equal"
      ? people.filter((p) => !excluded.has(p.id)).map((p) => p.id)
      : Object.keys(values ?? {});
  const valid = description.trim() !== "" && amount !== null && splitBetween.length > 0;

  function toggle(id: string) {
    const next = new Set(excluded);
    if (!next.delete(id)) next.add(id);
    setExcluded(next);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    const split = mode !== "equal" && values ? { split: { mode, values } } : {};
    onAdd({ description: description.trim(), amount, paidBy, splitBetween, ...split });
    setDescription("");
    setAmountInput("");
    setMode("equal");
    setExcluded(new Set());
    setShareInputs({});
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
      <label>
        Split{" "}
        <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
          <option value="equal">Equally</option>
          <option value="shares">By shares</option>
        </select>
      </label>
      {mode === "equal" && (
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
      )}
      {mode === "shares" && (
        <fieldset>
          <legend>Shares per person (0 leaves them out)</legend>
          {people.map((person) => (
            <label key={person.id}>
              {person.name}{" "}
              <input
                aria-label={`Shares for ${person.name}`}
                className="share"
                inputMode="numeric"
                value={shareInputs[person.id] ?? DEFAULT_SHARES}
                onChange={(e) => setShareInputs({ ...shareInputs, [person.id]: e.target.value })}
              />
            </label>
          ))}
        </fieldset>
      )}
      {mode === "shares" && values === null && (
        <p className="muted">Shares must be whole numbers from 0 to {MAX_SHARES}.</p>
      )}
      <button type="submit" disabled={!valid}>
        Add expense
      </button>
    </form>
  );
}
