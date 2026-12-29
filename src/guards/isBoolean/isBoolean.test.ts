import { isBoolean } from "./isBoolean";

describe("isBoolean", () => {
  const guard = isBoolean();

  it("should return true for boolean primitives", () => {
    expect(guard(true)).toBe(true);
    expect(guard(false)).toBe(true);
  });

  it("should return false for boxed Boolean objects and non-boolean values", () => {
    expect(guard(new Boolean(true))).toBe(false);
    expect(guard(0)).toBe(false);
    expect(guard(1)).toBe(false);
    expect(guard("")).toBe(false);
    expect(guard("true")).toBe(false);
    expect(guard("false")).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
  });
});
