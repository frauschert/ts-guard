import type { TypeOf } from "../types";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isString } from "../isString/isString";
import { isOptional } from "./isOptional";

describe("isOptional", () => {
  it("should accept undefined and values matching the inner guard", () => {
    const isStringOrUndefined = isOptional(isString());

    const sample: TypeOf<typeof isStringOrUndefined> = undefined;
    expect(isStringOrUndefined(sample)).toBe(true);
    expect(isStringOrUndefined(undefined)).toBe(true);
    expect(isStringOrUndefined("hello")).toBe(true);
    expect(isStringOrUndefined("")).toBe(true);
  });

  it("should reject values that are neither undefined nor matching the inner guard", () => {
    const isStringOrUndefined = isOptional(isString());

    expect(isStringOrUndefined(42)).toBe(false);
    expect(isStringOrUndefined(null)).toBe(false);
    expect(isStringOrUndefined(false)).toBe(false);
    expect(isStringOrUndefined({})).toBe(false);
  });

  it("should compose with compound guards", () => {
    const isOptionalItem = isOptional(isObject({ id: isNumber() }));

    expect(isOptionalItem(undefined)).toBe(true);
    expect(isOptionalItem({ id: 1 })).toBe(true);
    expect(isOptionalItem({ id: "1" })).toBe(false);
    expect(isOptionalItem(null)).toBe(false);
  });
});
