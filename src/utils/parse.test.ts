import { explainArrayOf, explainObject, withLabel } from "../debug";
import { isBoolean, isNull, isNumber, isObject, isString, isUndefined } from "../index";
import { type GuardAssertion, createAssert, parse, parseJSON, safeParse, withDefault } from "./parse";

describe("parse helpers", () => {
  describe("parse", () => {
    it("should return the typed value when valid, including falsy values", () => {
      expect(parse(isNumber(), 0)).toBe(0);
      expect(parse(isString(), "")).toBe("");
      expect(parse(isBoolean(), false)).toBe(false);
      expect(parse(isNull(), null)).toBeNull();
      expect(parse(isUndefined(), undefined)).toBeUndefined();
      expect(parse(isObject({ id: isNumber() }), { id: 1 })).toEqual({ id: 1 });
    });

    it("should throw TypeError with default, custom string, or custom function message", () => {
      expect(() => parse(isNumber(), "bad")).toThrow(TypeError);
      expect(() => parse(isNumber(), "bad")).toThrow("Value failed type guard validation");
      expect(() => parse(isNumber(), "bad", "Must be a number")).toThrow("Must be a number");
      expect(() => parse(isNumber(), "bad", (v) => `Expected number, got ${typeof v}`)).toThrow(
        "Expected number, got string",
      );
    });

    it("should format multi-line issues when given an ExplainGuard and allow custom override", () => {
      const userGuard = explainObject({
        name: withLabel(isString({ minLength: 1 }), "non-empty string"),
        scores: explainArrayOf(withLabel(isNumber({ integer: true }), "integer")),
      });

      expect(() => parse(userGuard, { name: "", scores: [10, "x"] })).toThrow(TypeError);
      expect(() => parse(userGuard, { name: "", scores: [10, "x"] })).toThrow(
        "name: expected non-empty string, received string\nscores[1]: expected integer, received string",
      );
      expect(() => parse(userGuard, { name: "", scores: [10, "x"] }, "Invalid user payload")).toThrow(
        "Invalid user payload",
      );
    });

    it("should format root-level ExplainGuard failures without a leading colon", () => {
      const strGuard = withLabel(isString(), "string");
      expect(() => parse(strGuard, 42)).toThrow("expected string, received number");
    });
  });

  describe("safeParse", () => {
    it("should return ok: true with value when valid", () => {
      const res = safeParse(isNumber(), 42);
      expect(res).toEqual({ ok: true, value: 42 });
    });

    it("should return ok: false with TypeError without throwing on failure", () => {
      const defaultRes = safeParse(isNumber(), "nope");
      expect(defaultRes.ok).toBe(false);
      if (!defaultRes.ok) {
        expect(defaultRes.error).toBeInstanceOf(TypeError);
        expect(defaultRes.error.message).toBe("Value failed type guard validation");
      }

      const customStrRes = safeParse(isNumber(), "nope", "Not a number");
      expect(customStrRes.ok).toBe(false);
      if (!customStrRes.ok) {
        expect(customStrRes.error.message).toBe("Not a number");
      }

      const customFnRes = safeParse(isNumber(), null, (v) => `Invalid: ${String(v)}`);
      expect(customFnRes.ok).toBe(false);
      if (!customFnRes.ok) {
        expect(customFnRes.error.message).toBe("Invalid: null");
      }

      const explainRes = safeParse(explainObject({ id: withLabel(isNumber(), "number") }), { id: "bad" });
      expect(explainRes.ok).toBe(false);
      if (!explainRes.ok) {
        expect(explainRes.error).toBeInstanceOf(TypeError);
        expect(explainRes.error.message).toBe("id: expected number, received string");
      }
    });
  });

  describe("parseJSON", () => {
    const isUser = isObject({ id: isNumber(), name: isString() });

    it("should parse valid JSON matching the guard", () => {
      const res = parseJSON(isUser, '{"id":1,"name":"Ada"}');
      expect(res).toEqual({ ok: true, value: { id: 1, name: "Ada" } });
    });

    it("should return SyntaxError for malformed JSON", () => {
      const res = parseJSON(isUser, "{invalid");
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.error).toBeInstanceOf(SyntaxError);
      }
    });

    it("should return TypeError when parsed JSON fails the guard", () => {
      const res = parseJSON(isUser, '{"id":"1","name":"Ada"}');
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.error).toBeInstanceOf(TypeError);
        expect(res.error.message).toBe("Parsed JSON failed type guard validation");
      }

      const customRes = parseJSON(isUser, '{"id":"1","name":"Ada"}', "Invalid user JSON");
      expect(customRes.ok).toBe(false);
      if (!customRes.ok) {
        expect(customRes.error.message).toBe("Invalid user JSON");
      }

      const explainUser = explainObject({
        id: withLabel(isNumber(), "number"),
        name: withLabel(isString(), "string"),
      });
      const explainRes = parseJSON(explainUser, '{"id":"1","name":"Ada"}');
      expect(explainRes.ok).toBe(false);
      if (!explainRes.ok) {
        expect(explainRes.error).toBeInstanceOf(TypeError);
        expect(explainRes.error.message).toBe("id: expected number, received string");
      }
    });

    it("should return TypeError when given a non-string input at runtime", () => {
      const res = parseJSON(isUser, 123 as unknown as string);
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.error).toBeInstanceOf(TypeError);
        expect(res.error.message).toBe("Expected a JSON string");
      }
    });
  });

  describe("withDefault", () => {
    it("should return the value when valid, including falsy valid values", () => {
      expect(withDefault(isNumber(), 99)(0)).toBe(0);
      expect(withDefault(isString(), "fallback")("")).toBe("");
      expect(withDefault(isBoolean(), true)(false)).toBe(false);
      expect(withDefault(isNull(), null)(null)).toBeNull();
    });

    it("should return the fallback when invalid and work cleanly in Array.prototype.map", () => {
      const toNum = withDefault(isNumber(), 0);
      expect(toNum("bad")).toBe(0);
      expect(toNum(undefined)).toBe(0);
      expect([1, "x", 3, null, 5].map(toNum)).toEqual([1, 0, 3, 0, 5]);
    });
  });

  describe("createAssert", () => {
    it("should narrow values and support default, factory, per-call, and ExplainGuard messages", () => {
      const assertStr: GuardAssertion<string> = createAssert(isString());
      const value: unknown = "ok";
      assertStr(value);
      const narrowed: string = value;
      expect(narrowed).toBe("ok");

      expect(() => assertStr(123)).toThrow(TypeError);
      expect(() => assertStr(123)).toThrow("Value failed type guard assertion");
      expect(() => assertStr(123, "Override")).toThrow("Override");

      const assertNum: GuardAssertion<number> = createAssert(isNumber(), "Factory default");
      expect(() => assertNum("x")).toThrow("Factory default");
      expect(() => assertNum("x", (v) => `Got ${typeof v}`)).toThrow("Got string");

      const assertFnNum: GuardAssertion<number> = createAssert(isNumber(), (v) => `Expected num, got ${typeof v}`);
      expect(() => assertFnNum(false)).toThrow("Expected num, got boolean");

      const assertUser: GuardAssertion<{ id: number }> = createAssert(
        explainObject({ id: withLabel(isNumber(), "number") }),
      );
      expect(() => assertUser({ id: "nope" })).toThrow("id: expected number, received string");
    });
  });
});
