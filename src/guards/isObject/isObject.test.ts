import vm from "vm";
import type { TypeOf } from "../types";
import { isObject, isObjectGuard } from "./isObject";
import { isStrictObject } from "../isStrictObject/isStrictObject";
import { isFunction } from "../isFunction/isFunction";
import { isNumber } from "../isNumber/isNumber";
import { isOptional } from "../isOptional/isOptional";
import { isString } from "../isString/isString";

describe("isObject", () => {
  it("should validate a simple object", () => {
    const guard = isObject({
      name: isString(),
      age: isNumber(),
    });

    expect(guard({ name: "John", age: 30 })).toBe(true);
    expect(guard({ name: "John", age: "30" })).toBe(false);
    expect(guard({ name: 42, age: 30 })).toBe(false);
  });

  it("should handle null and undefined", () => {
    const guard = isObject({
      name: isString(),
    });

    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
  });

  it("should validate nested objects", () => {
    const addressGuard = isObject({
      street: isString(),
      number: isNumber(),
    });

    const personGuard = isObject({
      name: isString(),
      address: addressGuard,
    });

    expect(
      personGuard({
        name: "John",
        address: { street: "Main St", number: 123 },
      }),
    ).toBe(true);

    expect(
      personGuard({
        name: "John",
        address: { street: "Main St", number: "123" },
      }),
    ).toBe(false);
  });

  it("should fail for objects with missing properties", () => {
    const guard = isObject({
      name: isString(),
      age: isNumber(),
    });

    expect(guard({ name: "John" })).toBe(false);
    expect(guard({ age: 30 })).toBe(false);
  });

  it("should fail for non-object values", () => {
    const guard = isObject({
      name: isString(),
    });

    expect(guard("not an object")).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard([])).toBe(false);
  });

  it("should ignore inherited prototype properties", () => {
    const toStringGuard = isObject({ toString: isFunction() });
    expect(toStringGuard({})).toBe(false);

    const nameGuard = isObject({ name: isString() });
    const inherited = Object.create({ name: "inherited" });
    expect(nameGuard(inherited)).toBe(false);
  });

  it("should validate null-prototype objects with own properties", () => {
    const guard = isObject({ name: isString(), age: isNumber() });
    const nullProto = Object.create(null) as Record<string, unknown>;
    nullProto.name = "Ada";
    nullProto.age = 36;

    expect(guard(nullProto)).toBe(true);
  });

  it("should reject arrays and built-in objects for empty shape", () => {
    const emptyGuard = isObject({});

    expect(emptyGuard({})).toBe(true);
    expect(emptyGuard(Object.create(null))).toBe(true);
    expect(emptyGuard(vm.runInNewContext("({})"))).toBe(true);

    const rejected: unknown[] = [
      [],
      new Date(),
      new Map(),
      new Set(),
      /abc/,
      new Error("e"),
      Promise.resolve(1),
      new URL("https://example.com"),
      Buffer.from("a"),
      new Uint8Array(),
    ];

    for (const value of rejected) {
      expect(emptyGuard(value)).toBe(false);
    }
  });

  it("should support optional properties at runtime and in inferred types", () => {
    const isPerson = isObject({
      name: isString(),
      age: isNumber(),
      email: isOptional(isString()),
    });

    const omittedEmail: TypeOf<typeof isPerson> = { name: "Ada", age: 30 };
    expect(isPerson(omittedEmail)).toBe(true);
    expect(isPerson({ name: "Ada", age: 30, email: undefined })).toBe(true);
    expect(isPerson({ name: "Ada", age: 30, email: "ada@example.com" })).toBe(true);
    expect(isPerson({ name: "Ada", age: 30, email: 123 })).toBe(false);

    // @ts-expect-error required property "name" cannot be omitted
    const missingName: TypeOf<typeof isPerson> = { age: 30 };
    expect(isPerson(missingName)).toBe(false);
  });

  it("should precompute Object.entries once at guard creation", () => {
    const entriesSpy = jest.spyOn(Object, "entries");
    try {
      const guard = isObject({ name: isString(), age: isNumber() });
      expect(entriesSpy).toHaveBeenCalledTimes(1);

      expect(guard({ name: "Ada", age: 30 })).toBe(true);
      expect(guard({ name: "Grace", age: 37 })).toBe(true);
      expect(guard({ name: "Invalid", age: "no" })).toBe(false);
      expect(entriesSpy).toHaveBeenCalledTimes(1);
    } finally {
      entriesSpy.mockRestore();
    }
  });

  it("should expose frozen defensive shape and strict metadata", () => {
    const rawShape = { name: isString(), age: isNumber() };
    const guard = isObject(rawShape);

    expect(guard.strict).toBe(false);
    expect(Object.isFrozen(guard.shape)).toBe(true);
    expect(guard.shape).not.toBe(rawShape);
    expect(Object.keys(guard.shape)).toEqual(["name", "age"]);

    (rawShape as Record<string, unknown>).name = isNumber();
    expect(guard({ name: "Ada", age: 36 })).toBe(true);
    expect(guard({ name: 123, age: 36 })).toBe(false);
  });

  it("should allow relaxing a strict ObjectGuard via isObject", () => {
    const strictUser = isStrictObject({ name: isString() });
    const looseUser = isObject(strictUser);

    expect(strictUser.strict).toBe(true);
    expect(looseUser.strict).toBe(false);
    expect(strictUser({ name: "Ada", extra: true })).toBe(false);
    expect(looseUser({ name: "Ada", extra: true })).toBe(true);
  });

  it("should identify ObjectGuard instances with isObjectGuard", () => {
    const check = isObjectGuard();
    expect(check(isObject({ a: isString() }))).toBe(true);
    expect(check(isStrictObject({ a: isString() }))).toBe(true);
    expect(check(isString())).toBe(false);
    expect(check({ shape: {}, strict: false })).toBe(false);
    expect(check(Object.assign(() => true, { shape: null, strict: false }))).toBe(false);
    expect(check(Object.assign(() => true, { shape: {}, strict: "no" }))).toBe(false);
    expect(check(null)).toBe(false);
  });
});
