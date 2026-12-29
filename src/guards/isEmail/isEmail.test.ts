import { isEmail } from "./isEmail";

describe("isEmail", () => {
  const guard = isEmail();

  it("should validate valid email addresses", () => {
    expect(guard("user@example.com")).toBe(true);
    expect(guard("test.email+tag@domain.co.uk")).toBe(true);
    expect(guard("user_name@sub.domain.org")).toBe(true);
  });

  it("should reject invalid email addresses", () => {
    expect(guard("invalid")).toBe(false);
    expect(guard("user@")).toBe(false);
    expect(guard("@domain.com")).toBe(false);
    expect(guard("user@domain")).toBe(false);
    expect(guard("user domain.com")).toBe(false);
    expect(guard("user@domain.")).toBe(false);
    expect(guard("")).toBe(false);
  });

  it("should reject non-string values", () => {
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(() => {})).toBe(false);
  });
});
