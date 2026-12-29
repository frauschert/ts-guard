import vm from "vm";
import { isRegExp } from "./isRegExp";

describe("isRegExp", () => {
  const guard = isRegExp();

  it("should validate RegExp instances", () => {
    expect(guard(/test/)).toBe(true);
    expect(guard(new RegExp("test"))).toBe(true);
    expect(guard(new RegExp("test", "g"))).toBe(true);
  });

  it("should validate cross-realm RegExp objects", () => {
    const crossRealm = vm.runInNewContext("/test/g");
    expect(guard(crossRealm)).toBe(true);
  });

  it("should reject non-RegExp, prototype, and spoofed values", () => {
    expect(guard("string")).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(() => {})).toBe(false);
    expect(guard(RegExp.prototype)).toBe(false);
    expect(guard({ [Symbol.toStringTag]: "RegExp" })).toBe(false);
  });
});
