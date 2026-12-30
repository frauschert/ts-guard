import { explainArrayOf, explainObject, explainStrictObject, explainTuple, withLabel } from "../debug";
import { isArrayOf, isNull, isNumber, isObject, isOptional, isString } from "../index";
import { isStandardSchema, toStandardSchema } from "./index";

describe("standard schema adapter", () => {
  describe("toStandardSchema with plain guards", () => {
    it("should validate valid values including falsy and nullable edge cases without an issues key", () => {
      const strSchema = toStandardSchema(isString());
      const numSchema = toStandardSchema(isNumber());
      const nullSchema = toStandardSchema(isNull());
      const optStrSchema = toStandardSchema(isOptional(isString()));

      const cases = [
        { schema: strSchema, input: "" },
        { schema: numSchema, input: 0 },
        { schema: nullSchema, input: null },
        { schema: optStrSchema, input: undefined },
        { schema: toStandardSchema(isObject({ ok: isString() })), input: { ok: "yes" } },
      ];

      for (const { schema, input } of cases) {
        const result = schema["~standard"].validate(input);
        expect(result.issues).toBeUndefined();
        expect("issues" in result).toBe(false);
        if (!result.issues) {
          expect(result.value).toEqual(input);
        }
      }
    });

    it("should return default, custom string, and custom function error messages without path on root failure", () => {
      const defaultSchema = toStandardSchema(isString());
      const stringMsgSchema = toStandardSchema(isString(), { message: "Must be a string" });
      const fnMsgSchema = toStandardSchema(isNumber(), {
        message: (value) => `Expected number, got ${typeof value}`,
      });

      const defaultFail = defaultSchema["~standard"].validate(42);
      expect(defaultFail).toEqual({
        issues: [{ message: "Invalid value" }],
      });
      if (defaultFail.issues) {
        expect("path" in defaultFail.issues[0]).toBe(false);
      }

      const stringFail = stringMsgSchema["~standard"].validate(false);
      expect(stringFail).toEqual({
        issues: [{ message: "Must be a string" }],
      });

      const fnFail = fnMsgSchema["~standard"].validate("nope");
      expect(fnFail).toEqual({
        issues: [{ message: "Expected number, got string" }],
      });
    });

    it("should remain a callable Guard<T> and compose with other guards", () => {
      const strSchema = toStandardSchema(isString({ minLength: 1 }));
      const userSchema = toStandardSchema(
        isObject({
          name: strSchema,
          tags: isArrayOf(strSchema),
        }),
      );

      expect(strSchema("hello")).toBe(true);
      expect(strSchema("")).toBe(false);
      expect(userSchema({ name: "Ada", tags: ["math", "code"] })).toBe(true);
      expect(userSchema({ name: "Ada", tags: ["math", ""] })).toBe(false);
    });

    it("should not mutate shared singleton guards", () => {
      const baseStringGuard = isString();
      const schemaA = toStandardSchema(baseStringGuard, { message: "A" });
      const schemaB = toStandardSchema(baseStringGuard, { message: "B" });

      expect(schemaA).not.toBe(schemaB);
      expect(schemaA).not.toBe(baseStringGuard);
      expect("~standard" in baseStringGuard).toBe(false);
      expect(schemaA["~standard"].validate(1)).toEqual({ issues: [{ message: "A" }] });
      expect(schemaB["~standard"].validate(1)).toEqual({ issues: [{ message: "B" }] });
    });

    it("should expose immutable, enumerable Standard Schema v1 metadata", () => {
      const schema = toStandardSchema(isString());
      const std = schema["~standard"];

      expect(std.version).toBe(1);
      expect(std.vendor).toBe("@frauschert/ts-guard");
      expect(Object.isFrozen(std)).toBe(true);

      const descriptor = Object.getOwnPropertyDescriptor(schema, "~standard");
      expect(descriptor).toEqual({
        value: std,
        enumerable: true,
        writable: false,
        configurable: false,
      });
    });
  });

  describe("toStandardSchema with ExplainGuard", () => {
    it("should return success result without issues for valid input", () => {
      const userGuard = explainObject({
        name: withLabel(isString({ minLength: 1 }), "non-empty string"),
        age: withLabel(isNumber({ integer: true }), "integer"),
      });
      const schema = toStandardSchema(userGuard);

      const result = schema["~standard"].validate({ name: "Ada", age: 36 });
      expect(result.issues).toBeUndefined();
      expect("issues" in result).toBe(false);
      expect(result).toEqual({ value: { name: "Ada", age: 36 } });
    });

    it("should omit path on root-level explain failures while preserving detailed message", () => {
      const schema = toStandardSchema(withLabel(isString(), "string"));
      const result = schema["~standard"].validate(123);

      expect(result).toEqual({
        issues: [{ message: "expected string, received number" }],
      });
      if (result.issues) {
        expect("path" in result.issues[0]).toBe(false);
      }
    });

    it("should map nested object, strict object, array, and tuple issues with exact paths", () => {
      const payloadGuard = explainStrictObject({
        users: explainArrayOf(
          explainObject({
            name: withLabel(isString({ minLength: 1 }), "non-empty string"),
            age: withLabel(isNumber({ integer: true }), "integer"),
          }),
        ),
        coords: explainTuple([withLabel(isNumber(), "number"), withLabel(isNumber(), "number")] as const),
      });
      const schema = toStandardSchema(payloadGuard);

      const result = schema["~standard"].validate({
        extra: true,
        users: [{ name: "Ada", age: "36" }],
        coords: [1, "2"],
      });

      expect(result).toEqual({
        issues: [
          {
            message: 'unexpected property "extra"',
            path: ["extra"],
          },
          {
            message: "expected integer, received string",
            path: ["users", 0, "age"],
          },
          {
            message: "expected number, received string",
            path: ["coords", 1],
          },
        ],
      });
    });
  });

  describe("isStandardSchema", () => {
    const check = isStandardSchema();

    it("should accept valid Standard Schema v1 values", () => {
      const fromAdapter = toStandardSchema(isString());
      const plainObj = {
        "~standard": {
          version: 1,
          vendor: "custom",
          validate: (value: unknown) => ({ value }),
        },
      };
      const nullProtoObj = Object.create(null);
      nullProtoObj["~standard"] = {
        version: 1,
        vendor: "null-proto",
        validate: (value: unknown) => ({ value }),
      };

      class SchemaClass {
        get ["~standard"]() {
          return {
            version: 1 as const,
            vendor: "class-vendor",
            validate: (value: unknown) => ({ value }),
          };
        }
      }

      expect(check(fromAdapter)).toBe(true);
      expect(check(plainObj)).toBe(true);
      expect(check(nullProtoObj)).toBe(true);
      expect(check(new SchemaClass())).toBe(true);
    });

    it("should reject non-conforming values", () => {
      expect(check(null)).toBe(false);
      expect(check(undefined)).toBe(false);
      expect(check("str")).toBe(false);
      expect(check(123)).toBe(false);
      expect(check(true)).toBe(false);
      expect(check(isString())).toBe(false);
      expect(check({ "~standard": null })).toBe(false);
      expect(
        check({
          "~standard": {
            version: 2,
            vendor: "future",
            validate: () => ({ value: 1 }),
          },
        }),
      ).toBe(false);
      expect(
        check({
          "~standard": {
            version: 1,
            vendor: 123,
            validate: () => ({ value: 1 }),
          },
        }),
      ).toBe(false);
      expect(
        check({
          "~standard": {
            version: 1,
            vendor: "missing-fn",
            validate: "not-a-fn",
          },
        }),
      ).toBe(false);
    });
  });
});
