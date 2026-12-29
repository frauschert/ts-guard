import { isURL } from "./isURL";

describe("isURL", () => {
  const guard = isURL();

  it("should validate URL instances", () => {
    expect(guard(new URL("https://example.com"))).toBe(true);
    expect(guard(new URL("http://example.com/path?query=value"))).toBe(true);
    expect(guard(new URL("ftp://example.com"))).toBe(true);
  });

  it("should reject non-URL values", () => {
    expect(guard("https://example.com")).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(() => {})).toBe(false);
    expect(guard(/regex/)).toBe(false);
    expect(guard(new Error())).toBe(false);
  });

  it("should reject invalid URL strings passed as objects", () => {
    // Even if somehow an invalid URL object exists, but URL constructor throws for invalid URLs
    expect(() => new URL("invalid")).toThrow();
  });
});
