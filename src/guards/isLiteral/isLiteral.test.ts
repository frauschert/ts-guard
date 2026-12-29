import type { TypeOf } from "../types";
import { isLiteral } from "./isLiteral";

describe("isLiteral", () => {
  it("should validate string, number, boolean, and bigint literals", () => {
    const isA = isLiteral("A");
    const isZero = isLiteral(0);
    const isFortyTwo = isLiteral(42);
    const isTrue = isLiteral(true);
    const isFalse = isLiteral(false);
    const isTenBigInt = isLiteral(10n);

    const a: TypeOf<typeof isA> = "A";
    const fortyTwo: TypeOf<typeof isFortyTwo> = 42;
    const t: TypeOf<typeof isTrue> = true;
    const ten: TypeOf<typeof isTenBigInt> = 10n;

    expect(isA(a)).toBe(true);
    expect(isZero(0)).toBe(true);
    expect(isFortyTwo(fortyTwo)).toBe(true);
    expect(isTrue(t)).toBe(true);
    expect(isFalse(false)).toBe(true);
    expect(isTenBigInt(ten)).toBe(true);
  });

  it("should reject non-matching values of same and different types", () => {
    expect(isLiteral("A")("a")).toBe(false);
    expect(isLiteral(42)("42")).toBe(false);
    expect(isLiteral(42)(43)).toBe(false);
    expect(isLiteral(true)(1)).toBe(false);
    expect(isLiteral(false)(0)).toBe(false);
    expect(isLiteral(10n)(10)).toBe(false);
    expect(isLiteral("A")(null)).toBe(false);
    expect(isLiteral("A")(undefined)).toBe(false);
  });
});
