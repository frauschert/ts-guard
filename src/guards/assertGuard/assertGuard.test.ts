import { isNumber } from "../isNumber/isNumber";
import { isString } from "../isString/isString";
import { assertGuard } from "./assertGuard";

describe("assertGuard", () => {
  it("should not throw and should narrow value when guard passes", () => {
    const value: unknown = "hello";
    assertGuard(isString(), value);
    const narrowed: string = value;
    expect(narrowed).toBe("hello");
  });

  it("should throw TypeError with default or custom message when guard fails", () => {
    expect(() => assertGuard(isNumber(), "nope")).toThrow(TypeError);
    expect(() => assertGuard(isNumber(), "nope")).toThrow("Value failed type guard assertion");
    expect(() => assertGuard(isNumber(), "nope", "Expected a number")).toThrow("Expected a number");
  });
});
