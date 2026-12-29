import type { TypeOf } from "../types";
import { isBoolean } from "../isBoolean/isBoolean";
import { isNumber } from "../isNumber/isNumber";
import { isString } from "../isString/isString";
import { isUnion } from "./isUnion";

describe("isUnion", () => {
  it("should match any branch of the union", () => {
    const isStringOrNumber = isUnion([isString(), isNumber()]);

    const a: TypeOf<typeof isStringOrNumber> = "John Doe";
    const b: TypeOf<typeof isStringOrNumber> = 42;

    expect(isStringOrNumber(a)).toBe(true);
    expect(isStringOrNumber(b)).toBe(true);
  });

  it("should reject values matching no branch", () => {
    const isStringOrNumber = isUnion([isString(), isNumber()]);

    expect(isStringOrNumber(null)).toBe(false);
    expect(isStringOrNumber(undefined)).toBe(false);
    expect(isStringOrNumber(true)).toBe(false);
    expect(isStringOrNumber({})).toBe(false);
    expect(isStringOrNumber([])).toBe(false);
  });

  it("should support 3+ branches and readonly tuples (as const)", () => {
    const isPrimitive = isUnion([isString(), isNumber(), isBoolean()] as const);

    const values: TypeOf<typeof isPrimitive>[] = ["hi", 1, false];
    for (const v of values) {
      expect(isPrimitive(v)).toBe(true);
    }
    expect(isPrimitive(null)).toBe(false);
    expect(isPrimitive(Symbol("s"))).toBe(false);
  });
});
