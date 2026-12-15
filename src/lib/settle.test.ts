import { describe, expect, it } from "vitest";
import { computeBalances, leftToAssign, settle } from "./settle";
import type { Expense, Person } from "./types";

const people: Person[] = [
  { id: "ana", name: "Ana" },
  { id: "ben", name: "Ben" },
  { id: "cho", name: "Cho" },
];

function expense(amount: number, paidBy: string, splitBetween: string[]): Expense {
  return { id: `${paidBy}-${amount}`, description: "test", amount, paidBy, splitBetween };
}

describe("computeBalances", () => {
  it("starts everyone at zero", () => {
    expect([...computeBalances(people, []).values()]).toEqual([0, 0, 0]);
  });

  it("splits an expense between everyone", () => {
    const balances = computeBalances(people, [expense(3000, "ana", ["ana", "ben", "cho"])]);
    expect(Object.fromEntries(balances)).toEqual({ ana: 2000, ben: -1000, cho: -1000 });
  });

  it("handles a payer who is not part of the split", () => {
    const balances = computeBalances(people, [expense(2000, "ana", ["ben", "cho"])]);
    expect(Object.fromEntries(balances)).toEqual({ ana: 2000, ben: -1000, cho: -1000 });
  });

  it("splits an expense by shares", () => {
    const values = { ana: 2, ben: 1, cho: 1 };
    const balances = computeBalances(people, [
      { ...expense(4000, "ana", ["ana", "ben", "cho"]), split: { mode: "shares", values } },
    ]);
    expect(Object.fromEntries(balances)).toEqual({ ana: 2000, ben: -1000, cho: -1000 });
  });

  it("splits by shares when the payer has none", () => {
    const values = { ana: 2, ben: 1 };
    const balances = computeBalances(people, [
      { ...expense(3000, "cho", ["ana", "ben"]), split: { mode: "shares", values } },
    ]);
    expect(Object.fromEntries(balances)).toEqual({ ana: -2000, ben: -1000, cho: 3000 });
  });

  it("splits an expense by exact amounts", () => {
    const values = { ana: 500, ben: 1000, cho: 1500 };
    const balances = computeBalances(people, [
      { ...expense(3000, "ana", ["ana", "ben", "cho"]), split: { mode: "exact", values } },
    ]);
    expect(Object.fromEntries(balances)).toEqual({ ana: 2500, ben: -1000, cho: -1500 });
  });

  it("splits by exact amounts when the payer owes nothing", () => {
    const values = { ana: 1234, ben: 766 };
    const balances = computeBalances(people, [
      { ...expense(2000, "cho", ["ana", "ben"]), split: { mode: "exact", values } },
    ]);
    expect(Object.fromEntries(balances)).toEqual({ ana: -1234, ben: -766, cho: 2000 });
  });
});

describe("leftToAssign", () => {
  it("is what remains of the total", () => {
    expect(leftToAssign(3000, {})).toBe(3000);
    expect(leftToAssign(3000, { ana: 1000, ben: 500 })).toBe(1500);
    expect(leftToAssign(3000, { ana: 1000, ben: 2000 })).toBe(0);
  });

  it("goes negative when too much is given out", () => {
    expect(leftToAssign(3000, { ana: 2500, ben: 1000 })).toBe(-500);
  });
});

describe("settle", () => {
  it("returns nothing when everyone is even", () => {
    expect(settle(computeBalances(people, []))).toEqual([]);
  });

  it("nets out debts across expenses", () => {
    const balances = computeBalances(people, [
      expense(3000, "ana", ["ana", "ben", "cho"]),
      expense(1500, "ben", ["ana", "ben", "cho"]),
    ]);
    expect(settle(balances)).toEqual([
      { from: "cho", to: "ana", amount: 1500 },
    ]);
  });

  it("settles a split by shares", () => {
    const values = { ana: 1, ben: 3 };
    const balances = computeBalances(people, [
      { ...expense(4000, "ana", ["ana", "ben"]), split: { mode: "shares", values } },
    ]);
    expect(settle(balances)).toEqual([{ from: "ben", to: "ana", amount: 3000 }]);
  });

  it("pays the biggest creditor first", () => {
    const balances = new Map([
      ["ana", 500],
      ["ben", 2000],
      ["cho", -2500],
    ]);
    expect(settle(balances)).toEqual([
      { from: "cho", to: "ben", amount: 2000 },
      { from: "cho", to: "ana", amount: 500 },
    ]);
  });
});
