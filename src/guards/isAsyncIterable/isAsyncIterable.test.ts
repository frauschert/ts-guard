import { Readable } from "stream";
import { isAsyncIterable } from "./isAsyncIterable";

describe("isAsyncIterable", () => {
  const guard = isAsyncIterable();

  it("should accept async generators, custom async iterables, and Node Readable streams", () => {
    async function* asyncGen() {
      yield 1;
    }
    const custom = {
      [Symbol.asyncIterator]() {
        return { next: async () => ({ value: 1, done: true }) };
      },
    };

    expect(guard(asyncGen())).toBe(true);
    expect(guard(custom)).toBe(true);
    expect(guard(new Readable({ read() {} }))).toBe(true);
  });

  it("should reject sync-only iterables, primitives, null, undefined, and plain objects", () => {
    function* syncGen() {
      yield 1;
    }

    expect(guard([])).toBe(false);
    expect(guard("abc")).toBe(false);
    expect(guard(new Set())).toBe(false);
    expect(guard(syncGen())).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard({})).toBe(false);
  });
});
