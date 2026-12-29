import { isError } from "./isError";

describe("isError", () => {
  const guard = isError();

  it("should validate Error instances", () => {
    expect(guard(new Error("test"))).toBe(true);
    expect(guard(new TypeError("test"))).toBe(true);
    expect(guard(new RangeError("test"))).toBe(true);
    expect(guard(new SyntaxError("test"))).toBe(true);
    expect(guard(new ReferenceError("test"))).toBe(true);
  });

  it("should reject non-Error values", () => {
    expect(guard("string")).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(() => {})).toBe(false);
    expect(guard(/regex/)).toBe(false);
  });
});
