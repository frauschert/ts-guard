import type { TypeOf } from "../types";
import { isNumber } from "../isNumber/isNumber";
import { isString } from "../isString/isString";
import { isPartial } from "./isPartial";

describe("isPartial", () => {
  const isPartialUser = isPartial({
    name: isString(),
    age: isNumber(),
  });

  it("should accept empty objects, partial objects, and explicit undefined values", () => {
    const sample: TypeOf<typeof isPartialUser> = { name: "Ada" };
    expect(isPartialUser({})).toBe(true);
    expect(isPartialUser(sample)).toBe(true);
    expect(isPartialUser({ age: 36 })).toBe(true);
    expect(isPartialUser({ name: undefined, age: 36 })).toBe(true);
    expect(isPartialUser({ name: "Ada", age: 36, extra: true })).toBe(true);
  });

  it("should reject invalid present property values and non-objects", () => {
    expect(isPartialUser({ name: 42 })).toBe(false);
    expect(isPartialUser({ age: "36" })).toBe(false);
    expect(isPartialUser(null)).toBe(false);
    expect(isPartialUser([])).toBe(false);
    expect(isPartialUser(new Date())).toBe(false);
  });

  it("should ignore inherited prototype properties", () => {
    const inherited = Object.create({ age: "invalid" });
    expect(isPartialUser(inherited)).toBe(true);
  });
});
