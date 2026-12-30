import type { TypeOf } from "../types";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isOptional } from "../isOptional/isOptional";
import { isString } from "../isString/isString";
import { isStrictObject } from "./isStrictObject";

describe("isStrictObject", () => {
  const isPerson = isStrictObject({
    name: isString(),
    age: isNumber(),
    email: isOptional(isString()),
  });

  it("should accept objects matching the exact shape (including omitted optionals)", () => {
    const person: TypeOf<typeof isPerson> = { name: "Ada", age: 36 };
    expect(isPerson(person)).toBe(true);
    expect(isPerson({ name: "Ada", age: 36, email: "ada@example.com" })).toBe(true);
    expect(isPerson({ name: "Ada", age: 36, email: undefined })).toBe(true);
  });

  it("should reject objects with extra unknown keys", () => {
    expect(isPerson({ name: "Ada", age: 36, extra: true })).toBe(false);
    expect(isPerson({ name: "Ada", age: 36, extra: undefined })).toBe(false);
  });

  it("should reject invalid properties, missing required keys, arrays, and null", () => {
    expect(isPerson({ name: "Ada" })).toBe(false);
    expect(isPerson({ name: "Ada", age: "36" })).toBe(false);
    expect(isPerson(null)).toBe(false);
    expect(isPerson([])).toBe(false);
    expect(isPerson(new Date())).toBe(false);
  });

  it("should expose frozen shape with strict: true and tighten a loose ObjectGuard", () => {
    expect(isPerson.strict).toBe(true);
    expect(Object.isFrozen(isPerson.shape)).toBe(true);
    expect(Object.keys(isPerson.shape)).toEqual(["name", "age", "email"]);

    const loose = isObject({ name: isString(), age: isNumber() });
    const tightened = isStrictObject(loose);

    expect(tightened.strict).toBe(true);
    expect(loose({ name: "Ada", age: 36, extra: 1 })).toBe(true);
    expect(tightened({ name: "Ada", age: 36, extra: 1 })).toBe(false);
    expect(tightened({ name: "Ada", age: 36 })).toBe(true);
  });
});
