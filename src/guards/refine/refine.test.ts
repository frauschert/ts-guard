import type { TypeOf } from "../types";
import { isArrayOf } from "../isArrayOf/isArrayOf";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isString } from "../isString/isString";
import { refine } from "./refine";

type UserId = string & { readonly __brand: "UserId" };

describe("refine", () => {
  it("should refine guards with a boolean predicate", () => {
    const isEvenInt = refine(isNumber({ integer: true }), (n) => n % 2 === 0);

    expect(isEvenInt(4)).toBe(true);
    expect(isEvenInt(0)).toBe(true);
    expect(isEvenInt(3)).toBe(false);
    expect(isEvenInt(2.5)).toBe(false);
    expect(isEvenInt("4")).toBe(false);
  });

  it("should narrow branded types with a type predicate", () => {
    const isUserId = refine(isString(), (s): s is UserId => s.startsWith("usr_") && s.length > 4);

    const id: TypeOf<typeof isUserId> = "usr_123" as UserId;
    expect(isUserId(id)).toBe(true);
    expect(isUserId("usr_")).toBe(false);
    expect(isUserId("abc_123")).toBe(false);
    expect(isUserId(123)).toBe(false);

    const candidate: unknown = "usr_456";
    if (isUserId(candidate)) {
      const branded: UserId = candidate;
      expect(branded).toBe("usr_456");
    }
  });

  it("should short-circuit predicate when base guard fails", () => {
    const predicate = jest.fn((n: number) => n > 10);
    const guard = refine(isNumber(), predicate);

    expect(guard("not a number")).toBe(false);
    expect(guard(null)).toBe(false);
    expect(predicate).toHaveBeenCalledTimes(0);

    expect(guard(20)).toBe(true);
    expect(predicate).toHaveBeenCalledTimes(1);
  });

  it("should compose cleanly with isObject and isArrayOf", () => {
    const isNonEmptyString = refine(isString(), (s) => s.trim().length > 0);
    const isTagList = isArrayOf(isNonEmptyString);
    const isPost = isObject({ title: isNonEmptyString, tags: isTagList });

    expect(isPost({ title: "Hello", tags: ["ts", "guard"] })).toBe(true);
    expect(isPost({ title: "   ", tags: ["ts"] })).toBe(false);
    expect(isPost({ title: "Hello", tags: ["ts", "  "] })).toBe(false);
  });
});
