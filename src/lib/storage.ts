import type { Expense, Person } from "./types";

const KEY = "tab-split:v1";

export interface Tab {
  people: Person[];
  expenses: Expense[];
}

export function loadTab(storage: Storage = localStorage): Tab {
  try {
    const data = JSON.parse(storage.getItem(KEY) ?? "");
    if (Array.isArray(data?.people) && Array.isArray(data?.expenses)) return data;
  } catch {
    // Nothing saved yet, or it isn't readable. Start fresh.
  }
  return { people: [], expenses: [] };
}

export function saveTab(tab: Tab, storage: Storage = localStorage): void {
  storage.setItem(KEY, JSON.stringify(tab));
}
