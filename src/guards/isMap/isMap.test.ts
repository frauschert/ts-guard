import vm from "vm";
import { isMap } from "./isMap";
import { isNumber } from "../isNumber/isNumber";
import { isString } from "../isString/isString";

describe("isMap", () => {
  it("should validate empty map", () => {
    const isStringNumberMap = isMap(isString(), isNumber());
    expect(isStringNumberMap(new Map())).toBe(true);
  });

  it("should validate valid map", () => {
    const isStringNumberMap = isMap(isString(), isNumber());
    const map = new Map([
      ["one", 1],
      ["two", 2],
    ]);
    expect(isStringNumberMap(map)).toBe(true);
  });

  it("should validate cross-realm Map objects", () => {
    const isStringNumberMap = isMap(isString(), isNumber());
    const valid = vm.runInNewContext("new Map([['one', 1], ['two', 2]])");
    const invalid = vm.runInNewContext("new Map([['one', 'nope']])");

    expect(isStringNumberMap(valid)).toBe(true);
    expect(isStringNumberMap(invalid)).toBe(false);
  });

  it("should reject invalid key type", () => {
    const isStringNumberMap = isMap(isString(), isNumber());
    const map = new Map([
      [1, 1],
      [2, 2],
    ]);
    expect(isStringNumberMap(map)).toBe(false);
  });

  it("should reject invalid value type", () => {
    const isStringNumberMap = isMap(isString(), isNumber());
    const map = new Map([
      ["one", "one"],
      ["two", "two"],
    ]);
    expect(isStringNumberMap(map)).toBe(false);
  });

  it("should reject non-Map and spoofed objects", () => {
    const isStringNumberMap = isMap(isString(), isNumber());
    expect(isStringNumberMap({})).toBe(false);
    expect(isStringNumberMap(null)).toBe(false);
    expect(isStringNumberMap(undefined)).toBe(false);
    expect(isStringNumberMap([["key", 1]])).toBe(false);
    expect(isStringNumberMap({ [Symbol.toStringTag]: "Map", entries: () => [] })).toBe(false);
  });
});
