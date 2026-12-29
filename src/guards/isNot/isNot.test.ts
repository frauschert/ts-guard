import { isNull } from "../isNull/isNull";
import { isString } from "../isString/isString";
import { isNot } from "./isNot";

describe("isNot", () => {
  it("should negate the wrapped guard and narrow union types", () => {
    const isNotString = isNot(isString());

    const value: string | number = 42;
    expect(isNotString(value)).toBe(true);
    if (isNotString(value)) {
      const n: number = value;
      expect(n).toBe(42);
    }

    expect(isNotString("hello")).toBe(false);
  });

  it("should work cleanly with Array.prototype.filter", () => {
    const items: (string | null)[] = ["a", null, "b", null, "c"];
    const nonNull: string[] = items.filter(isNot(isNull()));
    expect(nonNull).toEqual(["a", "b", "c"]);
  });
});
