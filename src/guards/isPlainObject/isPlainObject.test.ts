import vm from "vm";
import { isPlainObject } from "./isPlainObject";

describe("isPlainObject", () => {
  const guard = isPlainObject();

  it("should return true for plain, null-prototype, and cross-realm plain objects", () => {
    expect(guard({})).toBe(true);
    expect(guard({ a: 1 })).toBe(true);
    expect(guard(Object.create(null))).toBe(true);
    expect(guard(vm.runInNewContext("({ a: 1 })"))).toBe(true);
  });

  it("should return false for arrays, built-ins, class instances, and primitives", () => {
    class Foo {
      a = 1;
    }

    const rejected: unknown[] = [
      null,
      undefined,
      "str",
      42,
      true,
      Symbol("s"),
      () => {},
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
      new Foo(),
      vm.runInNewContext("new Date()"),
    ];

    for (const value of rejected) {
      expect(guard(value)).toBe(false);
    }
  });
});
