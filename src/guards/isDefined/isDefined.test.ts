import { isDefined } from "./isDefined";

describe("isDefined", () => {
  const guard = isDefined();

  it("should validate defined values", () => {
    expect(guard("string")).toBe(true);
    expect(guard(42)).toBe(true);
    expect(guard(true)).toBe(true);
    expect(guard({})).toBe(true);
    expect(guard([])).toBe(true);
    expect(guard(() => {})).toBe(true);
    expect(guard(0)).toBe(true);
    expect(guard(false)).toBe(true);
    expect(guard("")).toBe(true);
  });

  it("should reject null and undefined", () => {
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
  });
});
