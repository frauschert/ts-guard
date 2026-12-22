import type { AsyncGuard } from "../types";
import { isPromiseOf } from "./isPromiseOf";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isString } from "../isString/isString";

describe("isPromiseOf", () => {
  it("should match explicit AsyncGuard type and validate resolved primitive values", async () => {
    const isNumberPromise: AsyncGuard = isPromiseOf(isNumber());
    const isStringPromise: AsyncGuard = isPromiseOf(isString());

    const numberPromise = Promise.resolve(42);
    const stringPromise = Promise.resolve("test");

    await expect(isNumberPromise(numberPromise)).resolves.toBe(true);
    await expect(isNumberPromise(stringPromise)).resolves.toBe(false);
    await expect(isStringPromise(stringPromise)).resolves.toBe(true);
    await expect(isStringPromise(numberPromise)).resolves.toBe(false);
  });

  it("should validate resolved compound values", async () => {
    const isItemPromise = isPromiseOf(isObject({ id: isNumber() }));

    await expect(isItemPromise(Promise.resolve({ id: 1 }))).resolves.toBe(true);
    await expect(isItemPromise(Promise.resolve({ id: "1" }))).resolves.toBe(false);
    await expect(isItemPromise(Promise.resolve(null))).resolves.toBe(false);
  });

  it("should return a Promise resolving to false for non-promise inputs", async () => {
    const isNumberPromise = isPromiseOf(isNumber());
    const nonPromises: unknown[] = [
      null,
      undefined,
      42,
      "str",
      {},
      { then: () => {} },
      { then: 42 },
    ];

    for (const input of nonPromises) {
      const result = isNumberPromise(input);
      expect(result).toBeInstanceOf(Promise);
      await expect(result).resolves.toBe(false);
    }
  });

  it("should resolve to false for rejected promises", async () => {
    const rejectedPromise = Promise.reject(new Error("test error"));
    const isNumberPromise = isPromiseOf(isNumber());

    await expect(isNumberPromise(rejectedPromise)).resolves.toBe(false);
  });

  it("should unwrap nested promises", async () => {
    const nested = Promise.resolve(Promise.resolve(42));
    const isNumberPromise = isPromiseOf(isNumber());

    await expect(isNumberPromise(nested)).resolves.toBe(true);
  });

  it("should validate custom promise-like objects with then and catch", async () => {
    const promiseLike = {
      then<TResult1 = number, TResult2 = never>(
        onfulfilled?: ((value: number) => TResult1 | PromiseLike<TResult1>) | null,
        _onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
      ) {
        return Promise.resolve(7).then(onfulfilled);
      },
      catch() {
        return Promise.resolve(7);
      },
    };

    const isNumberPromise = isPromiseOf(isNumber());
    const isStringPromise = isPromiseOf(isString());

    await expect(isNumberPromise(promiseLike)).resolves.toBe(true);
    await expect(isStringPromise(promiseLike)).resolves.toBe(false);
  });

  it("should propagate errors thrown by valueGuard instead of swallowing them", async () => {
    const guardError = new Error("guard failure");
    const throwingGuard = (_x: unknown): _x is number => {
      throw guardError;
    };

    const check = isPromiseOf(throwingGuard);

    await expect(check(Promise.resolve(42))).rejects.toThrow("guard failure");
  });
});
