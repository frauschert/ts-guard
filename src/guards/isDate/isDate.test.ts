import vm from "vm";
import { isDate } from "./isDate";

describe("isDate", () => {
  const guard = isDate();

  it("should return true for valid Date objects", () => {
    expect(guard(new Date())).toBe(true);
    expect(guard(new Date("2023-01-01"))).toBe(true);
    expect(guard(new Date(1234567890000))).toBe(true);
    expect(guard(new Date("2023-12-31T23:59:59"))).toBe(true);
  });

  it("should validate cross-realm Date objects", () => {
    const crossRealmValid = vm.runInNewContext("new Date('2023-01-01')");
    const crossRealmInvalid = vm.runInNewContext("new Date('invalid')");

    expect(guard(crossRealmValid)).toBe(true);
    expect(guard(crossRealmInvalid)).toBe(false);
  });

  it("should return false for invalid Date objects", () => {
    expect(guard(new Date("invalid"))).toBe(false);
    expect(guard(new Date("foo"))).toBe(false);
    expect(guard(new Date("2023-13-45"))).toBe(false);
  });

  it("should return false for non-Date and spoofed values", () => {
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard("2023-01-01")).toBe(false);
    expect(guard(123456789)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard({ getTime: () => 1234567890000 })).toBe(false);
    expect(guard({ [Symbol.toStringTag]: "Date", getTime: () => 0 })).toBe(false);
    expect(guard([])).toBe(false);
    expect(guard(true)).toBe(false);
  });
});
