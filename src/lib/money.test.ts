import { describe, expect, it } from "vitest";
import { formatCents, parseAmount } from "./money";

describe("parseAmount", () => {
  it("parses whole and decimal amounts", () => {
    expect(parseAmount("12")).toBe(1200);
    expect(parseAmount("12.5")).toBe(1250);
    expect(parseAmount(" 12.34 ")).toBe(1234);
  });

  it("accepts amounts formatted with formatCents", () => {
    expect(parseAmount("$12.50")).toBe(1250);
    expect(parseAmount(formatCents(123456))).toBe(123456);
  });

  it("rejects anything that is not a positive amount", () => {
    for (const input of ["", "0", "-5", "abc", "1.234", "$"]) {
      expect(parseAmount(input)).toBeNull();
    }
  });
});

describe("formatCents", () => {
  it("formats cents as dollars", () => {
    expect(formatCents(1250)).toBe("$12.50");
    expect(formatCents(-5)).toBe("-$0.05");
  });
});
