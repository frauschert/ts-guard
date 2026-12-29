import type { TypeOf } from "../types";
import { isString } from "../isString/isString";
import { isNullable } from "./isNullable";

describe("isNullable", () => {
  const guard = isNullable(isString());

  it("should accept null and values matching the inner guard", () => {
    const sample: TypeOf<typeof guard> = null;
    expect(guard(sample)).toBe(true);
    expect(guard(null)).toBe(true);
    expect(guard("hello")).toBe(true);
    expect(guard("")).toBe(true);
  });

  it("should reject undefined and non-matching values", () => {
    expect(guard(undefined)).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(false)).toBe(false);
    expect(guard({})).toBe(false);
  });
});
