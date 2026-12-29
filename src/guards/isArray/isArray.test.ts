import { isArray } from "./isArray";

describe("isArray", () => {
  const guard = isArray();

  it("should validate arrays", () => {
    expect(guard([])).toBe(true);
    expect(guard([1, 2, 3])).toBe(true);
    expect(guard(["a", "b"])).toBe(true);
    expect(guard([{}, {}])).toBe(true);
  });

  it("should reject non-arrays", () => {
    expect(guard("string")).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(() => {})).toBe(false);
    expect(guard(Buffer.from("test"))).toBe(false);
  });
});
