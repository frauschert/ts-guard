import vm from "vm";
import { isPromise } from "./isPromise";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isString } from "../isString/isString";
import { isUnion } from "../isUnion/isUnion";

describe("isPromise", () => {
  it("should synchronously return true for native promises and promise-like objects", () => {
    const resolved = Promise.resolve(42);
    const pending = new Promise<void>(() => {});
    const crossRealm = vm.runInNewContext("Promise.resolve(42)");
    const promiseLike = {
      then: () => {},
      catch: () => {},
    };

    const guard = isPromise();

    for (const candidate of [resolved, pending, crossRealm, promiseLike]) {
      const result = guard(candidate);
      expect(typeof result).toBe("boolean");
      expect(result).toBe(true);
    }
  });

  it("should return false for bare thenables and non-promise values", () => {
    const guard = isPromise();
    const cases: unknown[] = [
      { then: () => {} },
      { catch: () => {} },
      { then: 42 },
      { then: () => {}, catch: 42 },
      null,
      undefined,
      0,
      42,
      "promise",
      true,
      {},
      [],
      () => Promise.resolve(1),
    ];

    for (const value of cases) {
      const result = guard(value);
      expect(typeof result).toBe("boolean");
      expect(result).toBe(false);
    }
  });

  it("should compose cleanly with synchronous guards", () => {
    const isWithPending = isObject({ pending: isPromise() });
    const isStringOrPromise = isUnion([isString(), isPromise()]);

    expect(isWithPending({ pending: Promise.resolve("ok") })).toBe(true);
    expect(isWithPending({ pending: { then: () => {} } })).toBe(false);

    expect(isStringOrPromise("hello")).toBe(true);
    expect(isStringOrPromise(Promise.resolve(1))).toBe(true);
    expect(isStringOrPromise(123)).toBe(false);
  });

  it("should narrow unknown to Promise<unknown> and reject guard arguments", () => {
    const val: unknown = Promise.resolve(42);
    if (isPromise()(val)) {
      const narrowed: Promise<unknown> = val;
      expect(narrowed).toBeInstanceOf(Promise);
    }

    // @ts-expect-error isPromise no longer accepts a value guard argument
    const invalid = isPromise(isNumber());
    expect(invalid(Promise.resolve(42))).toBe(true);
  });
});
