import { isUndefined } from "./isUndefined";

describe("isUndefined", () => {
  const guard = isUndefined();

  it("should return true for undefined and narrow unknown to undefined", () => {
    const value: unknown = undefined;
    expect(guard(value)).toBe(true);

    if (guard(value)) {
      const narrowed: undefined = value;
      expect(narrowed).toBeUndefined();
    }
  });

  it("should return false for null, falsy values, and non-primitives", () => {
    const rejected: unknown[] = [null, false, 0, "", Number.NaN, "undefined", {}, []];
    for (const value of rejected) {
      expect(guard(value)).toBe(false);
    }
  });
});
