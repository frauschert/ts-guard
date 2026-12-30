import { explainObject, withLabel } from "../../debug";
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

  it("should throw TypeError with default, custom string, or custom function message when guard fails", () => {
    expect(() => assertGuard(isNumber(), "nope")).toThrow(TypeError);
    expect(() => assertGuard(isNumber(), "nope")).toThrow("Value failed type guard assertion");
    expect(() => assertGuard(isNumber(), "nope", "Expected a number")).toThrow("Expected a number");
    expect(() => assertGuard(isNumber(), "nope", (v) => `Got ${typeof v}`)).toThrow("Got string");
  });

  it("should format structured issues when given an ExplainGuard without a custom message", () => {
    const userGuard = explainObject({
      age: withLabel(isNumber({ integer: true }), "integer"),
    });
    expect(() => assertGuard(userGuard, { age: "30" })).toThrow(TypeError);
    expect(() => assertGuard(userGuard, { age: "30" })).toThrow("age: expected integer, received string");
    expect(() => assertGuard(userGuard, { age: "30" }, "Custom error")).toThrow("Custom error");
  });
});
