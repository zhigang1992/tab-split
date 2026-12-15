import { describe, expect, it } from "vitest";
import { loadPayments, loadTab, savePayments, saveTab } from "./storage";

function fakeStorage(): Storage {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  } as Storage;
}

describe("storage", () => {
  it("returns an empty tab when nothing is saved", () => {
    expect(loadTab(fakeStorage())).toEqual({ people: [], expenses: [] });
  });

  it("round-trips a tab", () => {
    const storage = fakeStorage();
    const tab = {
      people: [{ id: "ana", name: "Ana" }],
      expenses: [
        { id: "1", description: "Taxi", amount: 1800, paidBy: "ana", splitBetween: ["ana"] },
      ],
    };
    saveTab(tab, storage);
    expect(loadTab(storage)).toEqual(tab);
  });

  it("ignores unreadable data", () => {
    const storage = fakeStorage();
    storage.setItem("tab-split:v1", "{oops");
    expect(loadTab(storage)).toEqual({ people: [], expenses: [] });
  });

  it("round-trips payments without touching the tab", () => {
    const storage = fakeStorage();
    const tab = { people: [{ id: "ana", name: "Ana" }], expenses: [] };
    saveTab(tab, storage);
    expect(loadPayments(storage)).toEqual([]);

    const payments = [{ id: "p1", from: "ben", to: "ana", amount: 900 }];
    savePayments(payments, storage);
    expect(loadPayments(storage)).toEqual(payments);
    expect(loadTab(storage)).toEqual(tab);
  });
});
