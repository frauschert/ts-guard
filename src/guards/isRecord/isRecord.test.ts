import vm from "vm";
import { isRecord } from "./isRecord";
import { isOneOf } from "../isOneOf/isOneOf";
import { isString } from "../isString/isString";
import { isNumber } from "../isNumber/isNumber";

describe("isRecord", () => {
  describe("with string values", () => {
    const isStringRecord = isRecord(isString());

    it("should return true for valid string record", () => {
      const validRecord = {
        key1: "value1",
        key2: "value2",
      };
      expect(isStringRecord(validRecord)).toBe(true);
    });

    it("should return true for empty object", () => {
      expect(isStringRecord({})).toBe(true);
    });

    it("should return true for null-prototype and cross-realm plain objects", () => {
      const emptyNullProto = Object.create(null);
      const populatedNullProto = Object.create(null) as Record<string, unknown>;
      populatedNullProto.a = "x";

      expect(isStringRecord(emptyNullProto)).toBe(true);
      expect(isStringRecord(populatedNullProto)).toBe(true);
      expect(isStringRecord(vm.runInNewContext("({ a: 'x' })"))).toBe(true);
    });

    it("should return false for non-object values", () => {
      expect(isStringRecord(null)).toBe(false);
      expect(isStringRecord(undefined)).toBe(false);
      expect(isStringRecord(42)).toBe(false);
      expect(isStringRecord("string")).toBe(false);
      expect(isStringRecord([])).toBe(false);
    });

    it("should return false for built-ins and custom class instances", () => {
      class Box {
        a = "x";
      }

      const rejected: unknown[] = [
        new Date(),
        new Map([["a", "x"]]),
        new Set(["x"]),
        /abc/,
        new Error("e"),
        Promise.resolve("x"),
        new URL("https://example.com"),
        Buffer.from("x"),
        new Uint8Array(),
        vm.runInNewContext("new Date()"),
        new Box(),
      ];

      for (const value of rejected) {
        expect(isStringRecord(value)).toBe(false);
      }
    });

    it("should return false if any value is not a string", () => {
      const invalidRecord = {
        key1: "value1",
        key2: 42,
      };
      expect(isStringRecord(invalidRecord)).toBe(false);
    });

    it("should invoke valueGuard with a single argument per value", () => {
      const spy = jest.fn((v: unknown): v is string => typeof v === "string");
      const guard = isRecord(spy as unknown as (v: unknown) => v is string);

      expect(guard({ a: "one", b: "two" })).toBe(true);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(spy.mock.calls).toEqual([["one"], ["two"]]);
    });
  });

  describe("with number values", () => {
    const isNumberRecord = isRecord(isNumber());

    it("should return true for valid number record", () => {
      const validRecord = {
        key1: 1,
        key2: 2,
      };
      expect(isNumberRecord(validRecord)).toBe(true);
    });

    it("should return false if any value is not a number", () => {
      const invalidRecord = {
        key1: 1,
        key2: "2",
      };
      expect(isNumberRecord(invalidRecord)).toBe(false);
    });
  });

  describe("with keyGuard and valueGuard", () => {
    it("should validate both keys and values for finite key unions", () => {
      const guard = isRecord(isOneOf(["a", "b"] as const), isNumber());

      expect(guard({})).toBe(true);
      expect(guard({ a: 1 })).toBe(true);
      expect(guard({ a: 1, b: 2 })).toBe(true);
      expect(guard({ c: 1 })).toBe(false);
      expect(guard({ a: "1" })).toBe(false);
      expect(guard(null)).toBe(false);
    });

    it("should validate constrained string keys and invoke each guard with a single argument", () => {
      const keySpy = jest.fn((k: unknown): k is string => typeof k === "string" && k.startsWith("x_"));
      const valSpy = jest.fn((v: unknown): v is number => typeof v === "number");
      const guard = isRecord(
        keySpy as unknown as (k: unknown) => k is string,
        valSpy as unknown as (v: unknown) => v is number,
      );

      expect(guard({ x_a: 1, x_b: 2 })).toBe(true);
      expect(keySpy.mock.calls).toEqual([["x_a"], ["x_b"]]);
      expect(valSpy.mock.calls).toEqual([[1], [2]]);
      expect(guard({ y_a: 1 })).toBe(false);
    });
  });
});
