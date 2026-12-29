import { isNull } from "./isNull";
import { isString } from "../isString/isString";
import { isUnion } from "../isUnion/isUnion";

describe("isNull", () => {
  it("should return true for null and narrow unknown to null", () => {
    const guard = isNull();
    const value: unknown = null;
    const result = guard(value);

    expect(result).toBe(true);
    if (guard(value)) {
      const narrowed: null = value;
      expect(narrowed).toBeNull();
    }
  });

  it("should return false for undefined", () => {
    expect(isNull()(undefined)).toBe(false);
  });

  it("should return false for other falsy values", () => {
    const guard = isNull();
    const falsyValues: unknown[] = [false, 0, -0, 0n, "", NaN];

    for (const value of falsyValues) {
      expect(guard(value)).toBe(false);
    }
  });

  it("should return false for non-null values", () => {
    const guard = isNull();
    const values: unknown[] = ["null", 1, {}, [], () => null, Symbol("null")];

    for (const value of values) {
      expect(guard(value)).toBe(false);
    }
  });

  it("should compose cleanly with isUnion", () => {
    const isNullableString = isUnion([isString(), isNull()]);

    expect(isNullableString("hello")).toBe(true);
    expect(isNullableString(null)).toBe(true);
    expect(isNullableString(undefined)).toBe(false);
    expect(isNullableString(42)).toBe(false);
  });
});
