import { isHexColor } from "./isHexColor";

describe("isHexColor", () => {
  const guard = isHexColor();

  it("should validate valid hex colors", () => {
    expect(guard("#fff")).toBe(true);
    expect(guard("#f0a8")).toBe(true); // 4-digit #RGBA
    expect(guard("#0000")).toBe(true);
    expect(guard("#FFFF")).toBe(true);
    expect(guard("#1a2b")).toBe(true);
    expect(guard("#ffffff")).toBe(true);
    expect(guard("#aabbcc")).toBe(true);
    expect(guard("#123456")).toBe(true);
    expect(guard("#ABCDEF")).toBe(true);
    expect(guard("#aabbccdd")).toBe(true); // with alpha
  });

  it("should reject invalid hex colors", () => {
    expect(guard("#ggg")).toBe(false); // invalid chars
    expect(guard("#ff")).toBe(false); // too short
    expect(guard("#fffffff")).toBe(false); // too long
    expect(guard("#12345")).toBe(false); // 5 chars
    expect(guard("#1234567")).toBe(false); // 7 chars
    expect(guard("fff")).toBe(false); // no #
    expect(guard("#")).toBe(false); // just #
    expect(guard("")).toBe(false);
  });

  it("should reject non-string values", () => {
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
  });
});
