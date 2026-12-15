import { describe, expect, it } from "vitest";
import { formatCents, parseAmount, parseShares, readShares } from "./money";

describe("parseAmount", () => {
  it("parses whole and decimal amounts", () => {
    expect(parseAmount("12")).toBe(1200);
    expect(parseAmount("12.5")).toBe(1250);
    expect(parseAmount(" 12.34 ")).toBe(1234);
  });

  it("rejects anything that is not a positive amount", () => {
    for (const input of ["", "0", "-5", "abc", "1.234", "1,50"]) {
      expect(parseAmount(input)).toBeNull();
    }
  });
});

describe("parseShares", () => {
  it("parses whole numbers, including zero", () => {
    expect(parseShares("0")).toBe(0);
    expect(parseShares(" 2 ")).toBe(2);
    expect(parseShares("007")).toBe(7);
  });

  it("treats an empty input as 0", () => {
    expect(parseShares("")).toBe(0);
    expect(parseShares("  ")).toBe(0);
  });

  it("allows up to 1000 shares", () => {
    expect(parseShares("1000")).toBe(1000);
    expect(parseShares("1001")).toBeNull();
    expect(parseShares("99999999999999999")).toBeNull();
  });

  it("rejects anything that is not a whole number", () => {
    for (const input of ["abc", "1.5", "-1", "1e3", "0x1"]) {
      expect(parseShares(input)).toBeNull();
    }
  });
});

describe("readShares", () => {
  it("defaults to one share each and leaves out zeros", () => {
    expect(readShares(["ana", "ben", "cho"], { ben: "0", cho: "3" })).toEqual({ ana: 1, cho: 3 });
  });

  it("leaves out a cleared input but uses the default for an untouched one", () => {
    expect(readShares(["ana", "ben"], { ben: "" })).toEqual({ ana: 1 });
  });

  it("is null when any input is not a whole number", () => {
    expect(readShares(["ana", "ben"], { ben: "1.5" })).toBeNull();
    expect(readShares(["ana", "ben"], { ben: "1001" })).toBeNull();
  });

  it("ignores inputs for people no longer in the list", () => {
    expect(readShares(["ana"], { gone: "abc" })).toEqual({ ana: 1 });
  });
});

describe("formatCents", () => {
  it("formats cents as dollars", () => {
    expect(formatCents(1250)).toBe("$12.50");
    expect(formatCents(-5)).toBe("-$0.05");
  });
});
