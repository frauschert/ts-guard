import type { TypeOf } from "../types";
import { isNumber } from "../isNumber/isNumber";
import { isNullish } from "./isNullish";

describe("isNullish", () => {
  const guard = isNullish(isNumber());

  it("should accept null, undefined, and values matching the inner guard", () => {
    const a: TypeOf<typeof guard> = null;
    const b: TypeOf<typeof guard> = undefined;
    const c: TypeOf<typeof guard> = 42;
    expect(guard(a)).toBe(true);
    expect(guard(b)).toBe(true);
    expect(guard(c)).toBe(true);
    expect(guard(0)).toBe(true);
  });

  it("should reject non-nullish non-matching values", () => {
    expect(guard("42")).toBe(false);
    expect(guard(false)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard(Number.NaN)).toBe(false);
  });
});
