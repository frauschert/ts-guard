import { isNumber } from "../isNumber/isNumber";
import { isString } from "../isString/isString";
import { isNonEmptyArray } from "./isNonEmptyArray";

describe("isNonEmptyArray", () => {
  const guard = isNonEmptyArray(isString());

  it("should accept arrays with one or more valid items", () => {
    expect(guard(["a"])).toBe(true);
    expect(guard(["a", "b"])).toBe(true);
  });

  it("should reject empty arrays, sparse arrays, invalid items, and non-arrays", () => {
    const sparse = new Array(2);
    sparse[0] = "a";

    expect(guard([])).toBe(false);
    expect(guard(sparse)).toBe(false);
    expect(guard(["a", 1])).toBe(false);
    expect(guard("a")).toBe(false);
    expect(guard(null)).toBe(false);
  });

  it("should respect minLength >= 2, maxLength, and unique constraints while never allowing empty", () => {
    const atLeastTwo = isNonEmptyArray(isNumber(), { minLength: 2, maxLength: 3, unique: true });
    expect(atLeastTwo([1])).toBe(false);
    expect(atLeastTwo([1, 2])).toBe(true);
    expect(atLeastTwo([1, 2, 3])).toBe(true);
    expect(atLeastTwo([1, 2, 3, 4])).toBe(false);
    expect(atLeastTwo([1, 1])).toBe(false);

    const zeroMin = isNonEmptyArray(isNumber(), { minLength: 0 });
    expect(zeroMin([])).toBe(false);
    expect(zeroMin([1])).toBe(true);
  });
});
