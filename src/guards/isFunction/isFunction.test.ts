import { isFunction } from "./isFunction";

describe("isFunction", () => {
  const guard = isFunction();

  it("should validate basic functions", () => {
    expect(guard(() => {})).toBe(true);
    expect(guard(function () {})).toBe(true);
    expect(guard(async () => {})).toBe(true);
    expect(guard(function* () {})).toBe(true);
  });

  it("should reject non-functions", () => {
    expect(guard("string")).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(/regex/)).toBe(false);
  });

  it("should validate method functions", () => {
    const obj = {
      method() {},
    };
    expect(guard(obj.method)).toBe(true);
  });

  it("should validate constructor functions", () => {
    expect(guard(Date)).toBe(true);
    expect(guard(Array)).toBe(true);
  });
});
