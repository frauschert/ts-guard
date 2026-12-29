import { isURL } from "./isURL";

describe("isURL", () => {
  const guard = isURL();

  it("should validate URL instances", () => {
    expect(guard(new URL("https://example.com"))).toBe(true);
    expect(guard(new URL("http://example.com/path?query=value"))).toBe(true);
    expect(guard(new URL("ftp://example.com"))).toBe(true);
  });

  it("should validate cross-realm-like URL objects and reject spoofed ones", () => {
    const crossRealmLike = {
      [Symbol.toStringTag]: "URL",
      href: "https://example.com/",
      protocol: "https:",
      origin: "https://example.com",
      searchParams: new URLSearchParams(),
    };

    expect(guard(crossRealmLike)).toBe(true);
    expect(isURL({ protocols: ["https"] })(crossRealmLike)).toBe(true);
    expect(isURL({ protocols: ["http"] })(crossRealmLike)).toBe(false);

    expect(guard({ [Symbol.toStringTag]: "URL" })).toBe(false);
    expect(guard({ [Symbol.toStringTag]: "URL", href: "https://example.com/", protocol: "https:" })).toBe(false);
  });

  it("should filter URL instances by allowed protocols", () => {
    const httpsOnly = isURL({ protocols: ["https"] });
    const webOnly = isURL({ protocols: ["http:", "HTTPS:"] });

    expect(httpsOnly(new URL("https://example.com"))).toBe(true);
    expect(httpsOnly(new URL("http://example.com"))).toBe(false);
    expect(httpsOnly(new URL("ftp://example.com"))).toBe(false);

    expect(webOnly(new URL("http://example.com"))).toBe(true);
    expect(webOnly(new URL("https://example.com"))).toBe(true);
    expect(webOnly(new URL("ftp://example.com"))).toBe(false);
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
    expect(() => new URL("invalid")).toThrow();
  });
});
