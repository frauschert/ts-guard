import { memoize } from "./memoize";
import { isBigInt, isBoolean, isNull, isNumber, isString, isUndefined } from "../guards/primitive";
import { isDate, isError, isMap, isRegExp, isSet } from "../guards/compound";

describe("memoize", () => {
  let callCount: number;
  let mockGuard: jest.Mock<boolean, [unknown]>;

  beforeEach(() => {
    callCount = 0;
    mockGuard = jest.fn((value: unknown) => {
      callCount++;
      return typeof value === "string";
    });
  });

  const asStringGuard = (fn: (value: unknown) => boolean) => fn as (value: unknown) => value is string;

  it("should cache results and avoid redundant calls", () => {
    const memoizedGuard = memoize(asStringGuard(mockGuard));

    expect(memoizedGuard("test")).toBe(true);
    expect(callCount).toBe(1);

    expect(memoizedGuard("test")).toBe(true);
    expect(callCount).toBe(1);

    expect(memoizedGuard("other")).toBe(true);
    expect(callCount).toBe(2);
  });

  it("should handle different types of values", () => {
    const memoizedGuard = memoize(asStringGuard(mockGuard));

    expect(memoizedGuard("string")).toBe(true);
    expect(memoizedGuard(42)).toBe(false);
    expect(memoizedGuard({})).toBe(false);

    expect(memoizedGuard("string")).toBe(true);
    expect(memoizedGuard(42)).toBe(false);
    expect(callCount).toBe(3);
  });

  it("should respect maxSize option", () => {
    const memoizedGuard = memoize(asStringGuard(mockGuard), { maxSize: 2 });

    memoizedGuard("a");
    memoizedGuard("b");
    memoizedGuard("c"); // Should evict "a"

    memoizedGuard("a");
    expect(callCount).toBe(4);
  });

  it("should use true LRU eviction instead of FIFO", () => {
    const memoizedGuard = memoize(asStringGuard(mockGuard), { maxSize: 2 });

    memoizedGuard("a"); // [a]
    memoizedGuard("b"); // [a, b]
    memoizedGuard("a"); // [b, a] (refreshes "a")
    expect(callCount).toBe(2);

    memoizedGuard("c"); // evicts "b", cache is [a, c]
    expect(callCount).toBe(3);

    memoizedGuard("a"); // still cached
    expect(callCount).toBe(3);

    memoizedGuard("b"); // evicted, recomputes
    expect(callCount).toBe(4);
  });

  it("should properly evict undefined keys from the LRU cache", () => {
    const memoizedGuard = memoize(asStringGuard(mockGuard), { maxSize: 2 });

    memoizedGuard(undefined); // [undefined]
    memoizedGuard("a"); // [undefined, "a"]
    memoizedGuard("b"); // should evict undefined, cache is ["a", "b"]
    expect(callCount).toBe(3);

    memoizedGuard(undefined); // must recompute
    expect(callCount).toBe(4);
  });

  it("should use custom keyFn with true LRU eviction", () => {
    const memoizedGuard = memoize(asStringGuard(mockGuard), {
      maxSize: 2,
      keyFn: (value) => `custom_${String(value)}`,
    });

    memoizedGuard("a"); // [a]
    memoizedGuard("b"); // [a, b]
    memoizedGuard("a"); // [b, a] (refreshes "a")
    expect(callCount).toBe(2);

    memoizedGuard("c"); // evicts "b"
    expect(callCount).toBe(3);

    memoizedGuard("a"); // still cached
    expect(callCount).toBe(3);

    memoizedGuard("b"); // recomputes
    expect(callCount).toBe(4);
  });

  it("should disable caching when maxSize is 0, negative, or NaN", () => {
    for (const maxSize of [0, -5, Number.NaN]) {
      callCount = 0;
      const memoizedDefault = memoize(asStringGuard(mockGuard), { maxSize });
      const obj = { id: 1 };

      memoizedDefault("a");
      memoizedDefault("a");
      memoizedDefault(obj);
      memoizedDefault(obj);
      expect(callCount).toBe(4);

      callCount = 0;
      const memoizedKeyFn = memoize(asStringGuard(mockGuard), {
        maxSize,
        keyFn: (v) => String(v),
      });

      memoizedKeyFn("a");
      memoizedKeyFn("a");
      expect(callCount).toBe(2);
    }
  });

  it("should not collide between distinct primitive types and special numbers", () => {
    const nullGuard = memoize(isNull());
    const undefinedGuard = memoize(isUndefined());
    const numberGuard = memoize(isNumber());
    const stringGuard = memoize(isString());
    const bigIntGuard = memoize(isBigInt());
    const boolGuard = memoize(isBoolean());

    expect(nullGuard(null)).toBe(true);
    expect(nullGuard(undefined)).toBe(false);
    expect(nullGuard(Number.NaN)).toBe(false);
    expect(nullGuard(Number.POSITIVE_INFINITY)).toBe(false);
    expect(nullGuard(Number.NEGATIVE_INFINITY)).toBe(false);
    expect(nullGuard("null")).toBe(false);

    expect(undefinedGuard(undefined)).toBe(true);
    expect(undefinedGuard(null)).toBe(false);

    expect(numberGuard(0)).toBe(true);
    expect(numberGuard("0")).toBe(false);
    expect(numberGuard(0n)).toBe(false);
    expect(numberGuard(false)).toBe(false);
    expect(numberGuard(1)).toBe(true);
    expect(numberGuard("1")).toBe(false);
    expect(numberGuard(1n)).toBe(false);
    expect(numberGuard(true)).toBe(false);

    expect(stringGuard("null")).toBe(true);
    expect(stringGuard(null)).toBe(false);
    expect(stringGuard("1")).toBe(true);
    expect(stringGuard(1)).toBe(false);
    expect(stringGuard(1n)).toBe(false);

    expect(bigIntGuard(1n)).toBe(true);
    expect(bigIntGuard(1)).toBe(false);
    expect(bigIntGuard("1")).toBe(false);

    expect(boolGuard(false)).toBe(true);
    expect(boolGuard(0)).toBe(false);
    expect(boolGuard(true)).toBe(true);
    expect(boolGuard(1)).toBe(false);

    const memoizedSpy = memoize(asStringGuard(mockGuard));
    memoizedSpy(Number.NaN);
    memoizedSpy(Number.NaN);
    expect(callCount).toBe(1);
  });

  it("should distinguish distinct symbols while caching identical symbol references", () => {
    const symA = Symbol("a");
    const symB = Symbol("a");
    const memoizedSpy = memoize(asStringGuard(mockGuard));

    expect(memoizedSpy(symA)).toBe(false);
    expect(memoizedSpy(symB)).toBe(false);
    expect(callCount).toBe(2);

    expect(memoizedSpy(symA)).toBe(false);
    expect(callCount).toBe(2);
  });

  it("should not collide between plain objects, built-ins, ISO strings, circular objects, and functions", () => {
    const plain = {};
    const map = new Map([["a", 1]]);
    const set = new Set([1]);
    const regex = /abc/;
    const error = new Error("boom");
    const iso = "2020-01-01T00:00:00.000Z";
    const date = new Date(iso);

    const dateGuard = memoize(isDate());
    const regExpGuard = memoize(isRegExp());
    const errorGuard = memoize(isError());
    const mapGuard = memoize(isMap(isString(), isNumber()));
    const setGuard = memoize(isSet(isNumber()));

    const candidates = [plain, map, set, regex, error, iso, date];

    for (const candidate of candidates) {
      expect(dateGuard(candidate)).toBe(candidate === date);
      expect(regExpGuard(candidate)).toBe(candidate === regex);
      expect(errorGuard(candidate)).toBe(candidate === error);
      expect(mapGuard(candidate)).toBe(candidate === map);
      expect(setGuard(candidate)).toBe(candidate === set);
    }

    const circularA: Record<string, unknown> = {};
    circularA.self = circularA;
    const circularB: Record<string, unknown> = {};
    circularB.self = circularB;

    const memoizedSpy = memoize(asStringGuard(mockGuard));
    expect(memoizedSpy(circularA)).toBe(false);
    expect(memoizedSpy(circularA)).toBe(false);
    expect(callCount).toBe(1);

    expect(memoizedSpy(circularB)).toBe(false);
    expect(callCount).toBe(2);

    const fnA = () => true;
    const fnB = () => false;
    expect(memoizedSpy(undefined)).toBe(false);
    expect(memoizedSpy(fnA)).toBe(false);
    expect(memoizedSpy(fnB)).toBe(false);
    expect(callCount).toBe(5);

    expect(memoizedSpy(fnA)).toBe(false);
    expect(callCount).toBe(5);
  });

  it("should handle null-prototype objects without throwing", () => {
    const nullProto = Object.create(null) as Record<string, unknown>;
    nullProto.name = "ts-guard";

    const circularNullProto = Object.create(null) as Record<string, unknown>;
    circularNullProto.self = circularNullProto;

    const memoizedSpy = memoize(asStringGuard(mockGuard));

    expect(memoizedSpy(nullProto)).toBe(false);
    expect(memoizedSpy(nullProto)).toBe(false);
    expect(callCount).toBe(1);

    expect(memoizedSpy(circularNullProto)).toBe(false);
    expect(memoizedSpy(circularNullProto)).toBe(false);
    expect(callCount).toBe(2);
  });

  it("should work with real guards", () => {
    const memoizedIsString = memoize(isString());

    expect(memoizedIsString("hello")).toBe(true);
    expect(memoizedIsString("hello")).toBe(true);
    expect(memoizedIsString(123)).toBe(false);
    expect(memoizedIsString(123)).toBe(false);
  });
});
