import type { TypeOf } from "../types";
import { isOneOf } from "./isOneOf";

describe("isOneOf", () => {
  it("should match any listed primitive value", () => {
    const guard = isOneOf(["A", 12, false, 1n] as const);

    const valid: TypeOf<typeof guard>[] = ["A", 12, false, 1n];
    for (const value of valid) {
      expect(guard(value)).toBe(true);
    }
  });

  it("should reject non-matching values and type mismatches", () => {
    const guard = isOneOf(["A", 12, false, 1n] as const);

    expect(guard("B")).toBe(false);
    expect(guard("12")).toBe(false);
    expect(guard(0)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(1)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
  });

  it("should return false for an empty array at runtime", () => {
    // @ts-expect-error isOneOf requires a non-empty tuple
    const guard = isOneOf([]);
    expect(guard("anything")).toBe(false);
    expect(guard(undefined)).toBe(false);
  });
});
