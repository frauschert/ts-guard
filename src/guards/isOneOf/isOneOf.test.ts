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

  it("should handle large value lists efficiently", () => {
    const values = Array.from({ length: 1000 }, (_, i) => `item_${i}`) as [string, ...string[]];
    const guard = isOneOf(values);

    expect(guard("item_0")).toBe(true);
    expect(guard("item_500")).toBe(true);
    expect(guard("item_999")).toBe(true);
    expect(guard("item_1000")).toBe(false);
  });

  it("should snapshot input values so later mutation does not affect the guard", () => {
    const values: [string, ...string[]] = ["a", "b"];
    const guard = isOneOf(values);

    values.push("c");
    values[0] = "z";

    expect(guard("a")).toBe(true);
    expect(guard("b")).toBe(true);
    expect(guard("c")).toBe(false);
    expect(guard("z")).toBe(false);
  });

  it("should return false for an empty array at runtime", () => {
    // @ts-expect-error isOneOf requires a non-empty tuple
    const guard = isOneOf([]);
    expect(guard("anything")).toBe(false);
    expect(guard(undefined)).toBe(false);
  });
});
