import type { Expense, Payment, Person } from "./types";

const KEY = "tab-split:v1";
const PAYMENTS_KEY = "tab-split:v1:payments";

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

/** Payments live under their own key so tabs saved before payments still load as-is. */
export function loadPayments(storage: Storage = localStorage): Payment[] {
  try {
    const data = JSON.parse(storage.getItem(PAYMENTS_KEY) ?? "");
    if (Array.isArray(data)) return data;
  } catch {
    // Nothing recorded yet.
  }
  return [];
}

export function savePayments(payments: Payment[], storage: Storage = localStorage): void {
  storage.setItem(PAYMENTS_KEY, JSON.stringify(payments));
}
