import { isBoolean } from "../isBoolean/isBoolean";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isStrictObject } from "../isStrictObject/isStrictObject";
import { isString } from "../isString/isString";
import { mergeObjects } from "./mergeObjects";

describe("mergeObjects", () => {
  it("should merge loose ObjectGuards and raw shapes", () => {
    const a = isObject({ id: isNumber() });
    const b = isObject({ name: isString() });
    const merged = mergeObjects(a, b);

    expect(merged.strict).toBe(false);
    expect(Object.keys(merged.shape)).toEqual(["id", "name"]);
    expect(merged({ id: 1, name: "Ada", extra: true })).toBe(true);
    expect(merged({ id: 1 })).toBe(false);

    const fromRaw = mergeObjects({ id: isNumber() }, { active: isBoolean() });
    expect(fromRaw.strict).toBe(false);
    expect(fromRaw({ id: 1, active: true })).toBe(true);
    expect(fromRaw({ id: 1 })).toBe(false);
  });

  it("should propagate strictness if either input guard is strict", () => {
    const loose = isObject({ id: isNumber() });
    const strict = isStrictObject({ name: isString() });

    const strictLeft = mergeObjects(strict, loose);
    const strictRight = mergeObjects(loose, strict);
    const strictBoth = mergeObjects(strict, isStrictObject({ active: isBoolean() }));

    expect(strictLeft.strict).toBe(true);
    expect(strictRight.strict).toBe(true);
    expect(strictBoth.strict).toBe(true);

    expect(strictLeft({ id: 1, name: "Ada" })).toBe(true);
    expect(strictLeft({ id: 1, name: "Ada", extra: 1 })).toBe(false);
    expect(strictRight({ id: 1, name: "Ada", extra: 1 })).toBe(false);
    expect(strictBoth({ name: "Ada", active: true, extra: 1 })).toBe(false);
  });

  it("should use right-biased override when keys overlap", () => {
    const left = isObject({ id: isString(), keep: isBoolean() });
    const right = isObject({ id: isNumber(), added: isString() });
    const merged = mergeObjects(left, right);

    expect(merged({ id: 42, keep: true, added: "ok" })).toBe(true);
    expect(merged({ id: "42", keep: true, added: "ok" })).toBe(false);
    expect(left({ id: "42", keep: true })).toBe(true);
  });
});
