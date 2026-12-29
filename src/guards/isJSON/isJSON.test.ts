import type { JsonValue } from "./isJSON";
import { isJSON } from "./isJSON";

describe("isJSON", () => {
  const guard = isJSON();

  it("should validate JSON primitives, arrays, and nested plain objects", () => {
    const valid: JsonValue[] = [
      null,
      true,
      false,
      0,
      -42.5,
      "hello",
      [],
      [1, "two", true, null, { nested: [3] }],
      { a: 1, b: "two", c: null, d: [true, false], e: { f: 0 } },
    ];

    for (const value of valid) {
      expect(guard(value)).toBe(true);
    }
  });

  it("should allow shared non-circular DAG references", () => {
    const shared = { x: 1 };
    expect(guard({ first: shared, second: shared, list: [shared, shared] })).toBe(true);
  });

  it("should reject circular references without throwing", () => {
    const circularObj: Record<string, unknown> = {};
    circularObj.self = circularObj;

    const circularArr: unknown[] = [];
    circularArr.push(circularArr);

    expect(guard(circularObj)).toBe(false);
    expect(guard(circularArr)).toBe(false);
  });

  it("should reject non-JSON values and sparse arrays", () => {
    const sparse = new Array(2);
    sparse[0] = 1;

    const rejected: unknown[] = [
      undefined,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      1n,
      Symbol("s"),
      () => {},
      new Date(),
      new Map(),
      new Set(),
      /abc/,
      sparse,
      { a: undefined },
      { a: Number.NaN },
      [undefined],
    ];

    for (const value of rejected) {
      expect(guard(value)).toBe(false);
    }
  });
});
