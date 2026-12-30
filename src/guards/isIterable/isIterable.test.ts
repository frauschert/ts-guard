import { isIterable } from "./isIterable";

describe("isIterable", () => {
  const guard = isIterable();

  it("should accept built-in and custom sync iterables", () => {
    function* gen() {
      yield 1;
    }
    const custom = {
      [Symbol.iterator]() {
        return { next: () => ({ value: 1, done: true }) };
      },
    };

    expect(guard([])).toBe(true);
    expect(guard("abc")).toBe(true);
    expect(guard("")).toBe(true);
    expect(guard(new Set())).toBe(true);
    expect(guard(new Map())).toBe(true);
    expect(guard(new Uint8Array())).toBe(true);
    expect(guard(gen())).toBe(true);
    expect(guard(custom)).toBe(true);
  });

  it("should reject non-iterables and async-only iterables", () => {
    async function* asyncGen() {
      yield 1;
    }

    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard(asyncGen())).toBe(false);
  });
});
