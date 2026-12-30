import type { TypeOf } from "../types";
import { extendObject } from "../extendObject/extendObject";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isStrictObject } from "../isStrictObject/isStrictObject";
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

  it("should accept loose and strict ObjectGuards, preserve strictness, and chain with extendObject", () => {
    const looseUser = isObject({ name: isString(), age: isNumber() });
    const strictUser = isStrictObject({ name: isString(), age: isNumber() });

    const loosePartial = isPartial(looseUser);
    const strictPartial = isPartial(strictUser);

    expect(loosePartial.strict).toBe(false);
    expect(loosePartial({ name: "Ada", extra: true })).toBe(true);

    expect(strictPartial.strict).toBe(true);
    expect(strictPartial({ name: "Ada" })).toBe(true);
    expect(strictPartial({ name: "Ada", extra: true })).toBe(false);

    const updateUser = extendObject(strictPartial, { id: isNumber() });
    expect(updateUser.strict).toBe(true);
    expect(updateUser({ id: 1 })).toBe(true);
    expect(updateUser({ id: 1, name: "Ada" })).toBe(true);
    expect(updateUser({ name: "Ada" })).toBe(false);
    expect(updateUser({ id: 1, extra: true })).toBe(false);
  });
});
