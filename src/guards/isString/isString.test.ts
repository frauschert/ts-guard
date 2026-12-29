import { isString } from "./isString";

describe("isString", () => {
  test("should be true for a string", () => {
    const value: unknown = "John Doe";
    const validator = isString();
    expect(validator(value)).toBeTruthy();
  });
  test("should be false for an number", () => {
    const value: unknown = 42;
    const validator = isString();
    expect(validator(value)).toBeFalsy();
  });

  it("should validate basic strings", () => {
    const validator = isString();
    expect(validator("hello")).toBe(true);
    expect(validator("")).toBe(true);
    expect(validator(123)).toBe(false);
    expect(validator(null)).toBe(false);
    expect(validator(undefined)).toBe(false);
  });

  it("should validate minLength constraint", () => {
    const validator = isString({ minLength: 3 });
    expect(validator("hello")).toBe(true);
    expect(validator("hi")).toBe(false);
    expect(validator("")).toBe(false);
  });

  it("should validate maxLength constraint", () => {
    const validator = isString({ maxLength: 5 });
    expect(validator("hello")).toBe(true);
    expect(validator("hi")).toBe(true);
    expect(validator("hello world")).toBe(false);
  });

  it("should validate pattern constraint", () => {
    const validator = isString({ pattern: /^[A-Z]+$/ });
    expect(validator("HELLO")).toBe(true);
    expect(validator("Hello")).toBe(false);
    expect(validator("123")).toBe(false);
  });

  it("should handle global (/g) patterns consistently across repeated calls", () => {
    const globalPattern = /abc/g;
    const validator = isString({ pattern: globalPattern });

    expect(validator("abc")).toBe(true);
    expect(validator("abc")).toBe(true);
    expect(validator("abc")).toBe(true);
    expect(validator("xyz")).toBe(false);
  });

  it("should handle sticky (/y) patterns consistently while preserving sticky semantics", () => {
    const stickyPattern = /abc/y;
    const validator = isString({ pattern: stickyPattern });

    expect(validator("abcdef")).toBe(true);
    expect(validator("abcdef")).toBe(true);
    expect(validator("xxabc")).toBe(false);
  });

  it("should not mutate caller RegExp lastIndex and should match from index 0", () => {
    const globalPattern = /abc/g;
    globalPattern.lastIndex = 2;

    const validator = isString({ pattern: globalPattern });
    expect(validator("abc")).toBe(true);
    expect(globalPattern.lastIndex).toBe(2);
    expect(validator("abcdef")).toBe(true);
    expect(globalPattern.lastIndex).toBe(2);
  });

  it("should handle trim option", () => {
    const validator = isString({ trim: true, minLength: 3 });
    expect(validator("  hi  ")).toBe(false);
    expect(validator("  hello  ")).toBe(true);
  });

  it("should handle multiple constraints", () => {
    const validator = isString({
      minLength: 3,
      maxLength: 8,
      pattern: /^[A-Z]/,
      trim: true,
    });
    expect(validator("Hello")).toBe(true);
    expect(validator("  Hello  ")).toBe(true);
    expect(validator("hi")).toBe(false);
    expect(validator("hello world")).toBe(false);
    expect(validator("hello")).toBe(false); // fails pattern
  });
});
