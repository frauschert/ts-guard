import { isEmail } from "./isEmail";

describe("isEmail", () => {
  const guard = isEmail();

  it("should validate valid email addresses", () => {
    expect(guard("user@example.com")).toBe(true);
    expect(guard("test.email+tag@domain.co.uk")).toBe(true);
    expect(guard("user_name@sub.domain.org")).toBe(true);
    expect(guard("user@example.xn--p1ai")).toBe(true);
    expect(guard("a@b.co")).toBe(true);
  });

  it("should enforce local-part and total length limits", () => {
    const local64 = "a".repeat(64);
    const local65 = "a".repeat(65);
    expect(guard(`${local64}@example.com`)).toBe(true);
    expect(guard(`${local65}@example.com`)).toBe(false);

    // 64 + 1 (@) + 63 + 1 (.) + 63 + 1 (.) + 57 + 1 (.) + 3 (.co) = 254
    const max254 = `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(57)}.com`;
    expect(max254.length).toBe(254);
    expect(guard(max254)).toBe(true);

    const over255 = `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(58)}.com`;
    expect(over255.length).toBe(255);
    expect(guard(over255)).toBe(false);
  });

  it("should reject invalid email addresses", () => {
    expect(guard("invalid")).toBe(false);
    expect(guard("user@")).toBe(false);
    expect(guard("@domain.com")).toBe(false);
    expect(guard("user@domain")).toBe(false);
    expect(guard("user domain.com")).toBe(false);
    expect(guard("user@domain.")).toBe(false);
    expect(guard("a@b..c")).toBe(false);
    expect(guard("a..b@example.com")).toBe(false);
    expect(guard(".user@example.com")).toBe(false);
    expect(guard("user.@example.com")).toBe(false);
    expect(guard("user@.example.com")).toBe(false);
    expect(guard("user@-example.com")).toBe(false);
    expect(guard("user@example-.com")).toBe(false);
    expect(guard("a@b@example.com")).toBe(false);
    expect(guard("user@example.123")).toBe(false);
    expect(guard("user@example.c")).toBe(false);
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
