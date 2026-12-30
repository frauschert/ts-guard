import { isBoolean } from "../isBoolean/isBoolean";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isOptional } from "../isOptional/isOptional";
import { isStrictObject } from "../isStrictObject/isStrictObject";
import { isString } from "../isString/isString";
import { extendObject } from "./extendObject";

describe("extendObject", () => {
  it("should extend a raw shape or loose ObjectGuard", () => {
    const fromRaw = extendObject({ id: isNumber() }, { name: isString() });
    expect(fromRaw.strict).toBe(false);
    expect(fromRaw({ id: 1, name: "Ada", extra: true })).toBe(true);
    expect(fromRaw({ id: 1 })).toBe(false);

    const base = isObject({ id: isNumber(), name: isString() });
    const extended = extendObject(base, { active: isBoolean() });

    expect(extended.strict).toBe(false);
    expect(Object.keys(base.shape)).toEqual(["id", "name"]);
    expect(Object.keys(extended.shape)).toEqual(["id", "name", "active"]);
    expect(extended({ id: 1, name: "Ada", active: true })).toBe(true);
    expect(extended({ id: 1, name: "Ada" })).toBe(false);
  });

  it("should preserve strictness when extending a strict ObjectGuard", () => {
    const base = isStrictObject({ id: isNumber() });
    const extended = extendObject(base, { name: isString() });

    expect(extended.strict).toBe(true);
    expect(extended({ id: 1, name: "Ada" })).toBe(true);
    expect(extended({ id: 1, name: "Ada", extra: true })).toBe(false);
  });

  it("should override existing keys (right-biased), including optional to required", () => {
    const base = isObject({ id: isString(), note: isOptional(isString()) });
    const overridden = extendObject(base, { id: isNumber(), note: isString() });

    expect(overridden({ id: 1, note: "required now" })).toBe(true);
    expect(overridden({ id: "1", note: "required now" })).toBe(false);
    expect(overridden({ id: 1 })).toBe(false);
    expect(base({ id: "1" })).toBe(true);
  });
});
