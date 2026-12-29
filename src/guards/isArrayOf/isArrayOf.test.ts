import { isArrayOf } from "./isArrayOf";
import { isString } from "../isString/isString";
import { isNumber } from "../isNumber/isNumber";
import { isOptional } from "../isOptional/isOptional";

describe("isArrayOf", () => {
  test("should return true when passed an array of strings", () => {
    const value: unknown = ["John", "Doe"];
    const isArrayOfString = isArrayOf(isString());
    expect(isArrayOfString(value)).toBeTruthy();
  });

  it("should return false for non-array values", () => {
    const guard = isArrayOf(isString());
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard("abc")).toBe(false);
    expect(guard(42)).toBe(false);
  });

  it("should reject sparse arrays while allowing dense arrays with explicit undefined", () => {
    const emptySparse = new Array(3);
    const partialSparse = new Array(3);
    partialSparse[0] = 1;
    partialSparse[2] = 3;

    expect(isArrayOf(isString())(emptySparse)).toBe(false);
    expect(isArrayOf(isNumber())(partialSparse)).toBe(false);
    expect(isArrayOf(isOptional(isString()))(new Array(2))).toBe(false);
    expect(isArrayOf(isOptional(isString()))([undefined, "a"])).toBe(true);
  });

  it("should invoke itemGuard with a single argument per element", () => {
    const spy = jest.fn((v: unknown): v is string => typeof v === "string");
    const guard = isArrayOf(spy as unknown as (v: unknown) => v is string);

    expect(guard(["a", "b"])).toBe(true);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls).toEqual([["a"], ["b"]]);
  });

  describe("with constraints", () => {
    it("should validate minLength constraint", () => {
      const guard = isArrayOf(isString(), { minLength: 2 });
      expect(guard(["a", "b"])).toBe(true);
      expect(guard(["a"])).toBe(false);
      expect(guard([])).toBe(false);
    });

    it("should validate maxLength constraint", () => {
      const guard = isArrayOf(isNumber(), { maxLength: 3 });
      expect(guard([1, 2, 3])).toBe(true);
      expect(guard([1, 2, 3, 4])).toBe(false);
    });

    it("should check minLength and maxLength before iterating items", () => {
      const spy = jest.fn((v: unknown): v is string => typeof v === "string");
      const guard = isArrayOf(spy as unknown as (v: unknown) => v is string, { minLength: 2, maxLength: 3 });

      expect(guard(["a"])).toBe(false);
      expect(guard(["a", "b", "c", "d"])).toBe(false);
      expect(spy).toHaveBeenCalledTimes(0);
    });

    it("should validate unique constraint and short-circuit on duplicates", () => {
      const guard = isArrayOf(isNumber(), { unique: true });
      expect(guard([1, 2, 3])).toBe(true);
      expect(guard([1, 2, 2])).toBe(false);

      const spy = jest.fn((v: unknown): v is string => typeof v === "string");
      const uniqueStringGuard = isArrayOf(spy as unknown as (v: unknown) => v is string, { unique: true });
      expect(uniqueStringGuard(["a", "a", "b"])).toBe(false);
      expect(spy).toHaveBeenCalledTimes(2);
    });

    it("should validate multiple constraints", () => {
      const guard = isArrayOf(isString(), {
        minLength: 2,
        maxLength: 4,
        unique: true,
      });
      expect(guard(["a", "b", "c"])).toBe(true);
      expect(guard(["a"])).toBe(false);
      expect(guard(["a", "b", "c", "d", "e"])).toBe(false);
      expect(guard(["a", "b", "b"])).toBe(false);
    });
  });
});
