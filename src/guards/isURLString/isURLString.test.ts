import { isURLString } from "./isURLString";

describe("isURLString", () => {
  const guard = isURLString();

  it("should validate valid URL strings", () => {
    expect(guard("https://example.com")).toBe(true);
    expect(guard("http://example.com:8080/path?query=value#hash")).toBe(true);
    expect(guard("ftp://example.com/file.txt")).toBe(true);
  });

  it("should filter URL strings by allowed protocols", () => {
    const httpsOrHttp = isURLString({ protocols: ["https", "http:"] });

    expect(httpsOrHttp("https://example.com")).toBe(true);
    expect(httpsOrHttp("http://example.com")).toBe(true);
    expect(httpsOrHttp("ftp://example.com")).toBe(false);
    expect(httpsOrHttp("javascript:alert(1)")).toBe(false);
  });

  it("should reject invalid URL strings", () => {
    expect(guard("")).toBe(false);
    expect(guard("not-a-url")).toBe(false);
    expect(guard("/relative/path")).toBe(false);
  });

  it("should reject non-string values", () => {
    expect(guard(new URL("https://example.com"))).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
  });
});
