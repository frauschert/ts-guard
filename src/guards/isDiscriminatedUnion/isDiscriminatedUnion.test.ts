import type { TypeOf } from "../types";
import { isLiteral } from "../isLiteral/isLiteral";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isString } from "../isString/isString";
import { isDiscriminatedUnion } from "./isDiscriminatedUnion";

describe("isDiscriminatedUnion", () => {
  const isShape = isDiscriminatedUnion("kind", {
    circle: isObject({ kind: isLiteral("circle"), radius: isNumber() }),
    rect: isObject({ kind: isLiteral("rect"), width: isNumber(), height: isNumber() }),
  });

  it("should validate matching discriminated variants", () => {
    const circle: TypeOf<typeof isShape> = { kind: "circle", radius: 5 };
    const rect: TypeOf<typeof isShape> = { kind: "rect", width: 2, height: 3 };

    expect(isShape(circle)).toBe(true);
    expect(isShape(rect)).toBe(true);
  });

  it("should reject mismatched variants, unknown tags, and invalid objects", () => {
    expect(isShape({ kind: "circle", width: 2 })).toBe(false);
    expect(isShape({ kind: "triangle", base: 2 })).toBe(false);
    expect(isShape({ radius: 5 })).toBe(false);
    expect(isShape(null)).toBe(false);
    expect(isShape([])).toBe(false);
    expect(isShape({ kind: true })).toBe(false);
  });

  it("should be safe against prototype keys as discriminators", () => {
    expect(isShape({ kind: "toString" })).toBe(false);
    expect(isShape({ kind: "constructor" })).toBe(false);
    expect(isShape({ kind: "__proto__" })).toBe(false);
    expect(isShape(Object.create({ kind: "circle", radius: 5 }))).toBe(false);
  });

  it("should support numeric discriminators", () => {
    const isPacket = isDiscriminatedUnion("code", {
      1: isObject({ code: isLiteral(1), text: isString() }),
      2: isObject({ code: isLiteral(2), count: isNumber() }),
    });

    expect(isPacket({ code: 1, text: "hi" })).toBe(true);
    expect(isPacket({ code: 2, count: 3 })).toBe(true);
    expect(isPacket({ code: 1, count: 3 })).toBe(false);
  });
});
