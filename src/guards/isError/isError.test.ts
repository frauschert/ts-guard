import vm from "vm";
import { isError } from "./isError";

describe("isError", () => {
  const guard = isError();

  it("should validate Error instances", () => {
    expect(guard(new Error("test"))).toBe(true);
    expect(guard(new TypeError("test"))).toBe(true);
    expect(guard(new RangeError("test"))).toBe(true);
    expect(guard(new SyntaxError("test"))).toBe(true);
    expect(guard(new ReferenceError("test"))).toBe(true);
  });

  it("should validate cross-realm Error objects", () => {
    expect(guard(vm.runInNewContext("new Error('boom')"))).toBe(true);
    expect(guard(vm.runInNewContext("new TypeError('boom')"))).toBe(true);
  });

  it("should reject non-Error and spoofed values", () => {
    expect(guard("string")).toBe(false);
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(() => {})).toBe(false);
    expect(guard(/regex/)).toBe(false);
    expect(guard({ [Symbol.toStringTag]: "Error" })).toBe(false);
  });
});
