import { isNumber, isString } from "../guards/primitive";
import {
  describeValue,
  explain,
  explainArrayOf,
  explainNullable,
  explainObject,
  explainOptional,
  explainRecord,
  explainStrictObject,
  explainTuple,
  explainUnion,
  formatIssues,
  formatPath,
  isExplainGuard,
  withLabel,
} from "./index";

describe("debug / explain mode", () => {
  it("should describe values accurately", () => {
    expect(describeValue(null)).toBe("null");
    expect(describeValue(undefined)).toBe("undefined");
    expect(describeValue([])).toBe("array");
    expect(describeValue(Number.NaN)).toBe("NaN");
    expect(describeValue(new Date())).toBe("date");
    expect(describeValue(/abc/)).toBe("regexp");
    expect(describeValue(new Map())).toBe("map");
    expect(describeValue(new Set())).toBe("set");
    expect(describeValue(new Error("x"))).toBe("error");
    expect(describeValue(new URL("https://example.com"))).toBe("url");
    expect(describeValue(Promise.resolve(1))).toBe("promise");
    expect(describeValue({})).toBe("object");
    expect(describeValue("hi")).toBe("string");
    expect(describeValue(42)).toBe("number");
  });

  it("should format paths and issues clearly", () => {
    expect(formatPath([])).toBe("");
    expect(formatPath(["user", "items", 1, "zip"])).toBe("user.items[1].zip");
    expect(formatPath([0, "name"])).toBe("[0].name");

    const text = formatIssues([
      { path: [], expected: "object", received: "null", message: "expected object, received null" },
      { path: ["user", "age"], expected: "number", received: "string", message: "expected number, received string" },
    ]);

    expect(text).toBe("expected object, received null\nuser.age: expected number, received string");
  });

  it("should explain plain guards and labeled guards", () => {
    const plainResult = explain(isString(), 42, "string");
    expect(plainResult.ok).toBe(false);
    if (!plainResult.ok) {
      expect(formatIssues(plainResult.issues)).toBe("expected string, received number");
    }

    const labeled = withLabel(isNumber({ positive: true }), "positive number");
    expect(labeled(5)).toBe(true);
    expect(labeled(-1)).toBe(false);

    const ok = explain(labeled, 5);
    expect(ok).toEqual({ ok: true, value: 5, issues: [] });

    const fail = explain(labeled, -1);
    expect(fail.ok).toBe(false);
    if (!fail.ok) {
      expect(formatIssues(fail.issues)).toBe("expected positive number, received number");
    }
  });

  it("should collect multiple nested issues across objects, arrays, tuples, and records", () => {
    const isUser = explainObject({
      name: withLabel(isString({ minLength: 1 }), "non-empty string"),
      age: withLabel(isNumber({ integer: true }), "integer"),
      tags: explainArrayOf(withLabel(isString(), "string"), { minLength: 1, unique: true }),
      coords: explainTuple([withLabel(isNumber(), "number"), withLabel(isNumber(), "number")] as const),
      meta: explainRecord(withLabel(isString(), "string")),
      nickname: explainOptional(withLabel(isString(), "string")),
      deletedAt: explainNullable(withLabel(isNumber(), "number")),
    });

    const valid: unknown = {
      name: "Ada",
      age: 36,
      tags: ["ts", "math"],
      coords: [51.5, -0.1],
      meta: { role: "admin" },
      deletedAt: null,
    };

    expect(isUser(valid)).toBe(true);
    expect(explain(isUser, valid)).toEqual({ ok: true, value: valid, issues: [] });

    const invalid: unknown = {
      name: "",
      age: "36",
      tags: ["ts", "ts", 99],
      coords: [51.5, "west"],
      meta: { role: 123 },
      nickname: 42,
      deletedAt: "never",
    };

    const result = explain(isUser, invalid);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const formatted = formatIssues(result.issues);
      expect(formatted).toContain("name: expected non-empty string, received string");
      expect(formatted).toContain("age: expected integer, received string");
      expect(formatted).toContain("tags[1]: expected unique array element, received duplicate");
      expect(formatted).toContain("tags[2]: expected string, received number");
      expect(formatted).toContain("coords[1]: expected number, received string");
      expect(formatted).toContain("meta.role: expected string, received number");
      expect(formatted).toContain("nickname: expected string, received number");
      expect(formatted).toContain("deletedAt: expected number, received string");
    }
  });

  it("should report unexpected properties in explainStrictObject", () => {
    const strict = explainStrictObject({ id: withLabel(isNumber(), "number") });
    const result = explain(strict, { id: 1, extra: "oops" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(formatIssues(result.issues)).toBe('extra: unexpected property "extra"');
    }
  });

  it("should report array length constraints, sparse holes, tuple length mismatch, and union failures", () => {
    const sparse = new Array(2);
    sparse[0] = "ok";

    const arrGuard = explainArrayOf(withLabel(isString(), "string"), { minLength: 2, maxLength: 1 });
    const arrRes = explain(arrGuard, sparse);
    expect(arrRes.ok).toBe(false);
    if (!arrRes.ok) {
      expect(formatIssues(arrRes.issues)).toContain("expected array of length <= 1, received 2");
      expect(formatIssues(arrRes.issues)).toContain("[1]: expected defined array element, received sparse hole");
    }

    const tupRes = explain(explainTuple([isString(), isNumber()] as const), ["only-one"]);
    expect(tupRes.ok).toBe(false);
    if (!tupRes.ok) {
      expect(formatIssues(tupRes.issues)).toBe("expected tuple of length 2, received 1");
    }

    const unionGuard = explainUnion([isString(), isNumber()] as const);
    expect(explain(unionGuard, "hi").ok).toBe(true);
    const unionFail = explain(unionGuard, false);
    expect(unionFail.ok).toBe(false);
    if (!unionFail.ok) {
      expect(formatIssues(unionFail.issues)).toBe("expected value matching union, received boolean");
    }
  });

  describe("isExplainGuard", () => {
    const check = isExplainGuard();

    it("should return the same singleton predicate", () => {
      expect(isExplainGuard()).toBe(check);
    });

    it("should accept ExplainGuard instances and functions with an explain method", () => {
      const customGuard = Object.assign((x: unknown): x is string => typeof x === "string", {
        explain: () => [],
      });

      expect(check(explainObject({ a: isString() }))).toBe(true);
      expect(check(withLabel(isNumber(), "number"))).toBe(true);
      expect(check(customGuard)).toBe(true);
    });

    it("should reject plain guards, non-functions, and functions with non-function explain", () => {
      const badFn = Object.assign((x: unknown): x is string => typeof x === "string", {
        explain: "not-a-function",
      });

      expect(check(isString())).toBe(false);
      expect(check({ explain: () => [] })).toBe(false);
      expect(check(badFn)).toBe(false);
      expect(check(null)).toBe(false);
      expect(check(undefined)).toBe(false);
      expect(check("str")).toBe(false);
      expect(check(123)).toBe(false);
    });
  });
});
