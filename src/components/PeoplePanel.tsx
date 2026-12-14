import { type FormEvent, useState } from "react";
import type { Person } from "../lib/types";

interface Props {
  people: Person[];
  /** People who appear in an expense and can't be removed. */
  lockedIds: Set<string>;
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
}

export function PeoplePanel({ people, lockedIds, onAdd, onRemove }: Props) {
  const [name, setName] = useState("");
  const trimmed = name.trim();
  const taken = people.some((p) => p.name.toLowerCase() === trimmed.toLowerCase());

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!trimmed || taken) return;
    onAdd(trimmed);
    setName("");
  }

  return (
    <section>
      <h2>People</h2>
      <form className="row" onSubmit={submit}>
        <input
          aria-label="Name"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" disabled={!trimmed || taken}>
          Add person
        </button>
      </form>
      <ul className="chips">
        {people.map((person) => (
          <li key={person.id}>
            {person.name}
            {!lockedIds.has(person.id) && (
              <button
                type="button"
                className="link"
                aria-label={`Remove ${person.name}`}
                onClick={() => onRemove(person.id)}
              >
                ×
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
