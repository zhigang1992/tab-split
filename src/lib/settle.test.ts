import { describe, expect, it } from "vitest";
import { computeBalances, settle } from "./settle";
import type { Expense, Payment, Person } from "./types";

const people: Person[] = [
  { id: "ana", name: "Ana" },
  { id: "ben", name: "Ben" },
  { id: "cho", name: "Cho" },
];

function expense(amount: number, paidBy: string, splitBetween: string[]): Expense {
  return { id: `${paidBy}-${amount}`, description: "test", amount, paidBy, splitBetween };
}

function payment(from: string, to: string, amount: number): Payment {
  return { id: `${from}-${to}-${amount}`, from, to, amount };
}

const sum = (balances: Map<string, number>) => [...balances.values()].reduce((a, b) => a + b, 0);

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

describe("payments", () => {
  const dinner = expense(3000, "ana", ["ana", "ben", "cho"]);

  it("keeps balances adding up to zero", () => {
    const balances = computeBalances(people, [dinner], [payment("ben", "ana", 1000)]);
    expect(sum(balances)).toBe(0);
  });

  it("only moves the payer and the receiver, by the amount paid", () => {
    const before = computeBalances(people, [dinner]);
    const after = computeBalances(people, [dinner], [payment("ben", "ana", 400)]);
    expect(after.get("cho")).toBe(before.get("cho"));
    expect(Math.abs(after.get("ben")! - before.get("ben")!)).toBe(400);
    expect(Math.abs(after.get("ana")! - before.get("ana")!)).toBe(400);
  });

  it("drops a transfer from Settle up once it is paid in full", () => {
    const balances = computeBalances(people, [dinner], [payment("ben", "ana", 1000)]);
    expect(settle(balances)).not.toContainEqual({ from: "ben", to: "ana", amount: 1000 });
    expect(settle(balances)).toContainEqual({ from: "cho", to: "ana", amount: 1000 });
  });
});
