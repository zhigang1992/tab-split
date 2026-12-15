import { describe, expect, it } from "vitest";
import { computeBalances } from "./settle";
import { loadTab, saveTab } from "./storage";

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

  it("loads a tab saved before split modes as equal splits", () => {
    const storage = fakeStorage();
    const saved = {
      people: [
        { id: "ana", name: "Ana" },
        { id: "ben", name: "Ben" },
      ],
      expenses: [
        { id: "1", description: "Taxi", amount: 1800, paidBy: "ana", splitBetween: ["ana", "ben"] },
      ],
    };
    storage.setItem("tab-split:v1", JSON.stringify(saved));
    const tab = loadTab(storage);
    expect(tab).toEqual(saved);
    expect(Object.fromEntries(computeBalances(tab.people, tab.expenses))).toEqual({
      ana: 900,
      ben: -900,
    });
  });

  it("round-trips an expense with an uneven split", () => {
    const storage = fakeStorage();
    const tab = {
      people: [
        { id: "ana", name: "Ana" },
        { id: "ben", name: "Ben" },
      ],
      expenses: [
        {
          id: "1",
          description: "Dinner",
          amount: 3000,
          paidBy: "ana",
          splitBetween: ["ana", "ben"],
          split: { mode: "shares" as const, values: { ana: 2, ben: 1 } },
        },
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
});
