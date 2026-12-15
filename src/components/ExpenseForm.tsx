import { type FormEvent, useState } from "react";
import {
  DEFAULT_SHARES,
  MAX_SHARES,
  formatCents,
  parseAmount,
  readAmounts,
  readShares,
} from "../lib/money";
import { leftToAssign } from "../lib/settle";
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
  const [owedInputs, setOwedInputs] = useState<Record<string, string>>({});

  const amount = parseAmount(amountInput);
  const paidBy = people.some((p) => p.id === payer) ? payer : (people[0]?.id ?? "");
  const ids = people.map((p) => p.id);
  const values =
    mode === "shares"
      ? readShares(ids, shareInputs)
      : mode === "exact"
        ? readAmounts(ids, owedInputs)
        : null;
  const splitBetween =
    mode === "equal"
      ? people.filter((p) => !excluded.has(p.id)).map((p) => p.id)
      : Object.keys(values ?? {});
  const left = mode === "exact" && values && amount !== null ? leftToAssign(amount, values) : null;
  const valid =
    description.trim() !== "" &&
    amount !== null &&
    splitBetween.length > 0 &&
    (mode !== "exact" || left === 0);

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
    setOwedInputs({});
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
          <option value="exact">Exact amounts</option>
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
      {mode === "exact" && (
        <fieldset>
          <legend>Amount per person</legend>
          {people.map((person) => (
            <label key={person.id}>
              {person.name}{" "}
              <input
                aria-label={`Amount for ${person.name}`}
                className="owed"
                inputMode="decimal"
                placeholder="0.00"
                value={owedInputs[person.id] ?? ""}
                onChange={(e) => setOwedInputs({ ...owedInputs, [person.id]: e.target.value })}
              />
            </label>
          ))}
        </fieldset>
      )}
      {mode === "exact" && values === null && (
        <p className="muted">Amounts must look like 12 or 12.50.</p>
      )}
      {mode === "exact" && values !== null && amount === null && (
        <p className="muted">Enter the total amount to see what is left to assign.</p>
      )}
      {left !== null && (
        <p className="muted" aria-live="polite">
          {left >= 0 ? `Left to assign: ${formatCents(left)}` : `Over by ${formatCents(-left)}`}
        </p>
      )}
      <button type="submit" disabled={!valid}>
        Add expense
      </button>
    </form>
  );
}
