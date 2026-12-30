import type { TypeOf } from "../types";
import { isBoolean } from "../isBoolean/isBoolean";
import { isNumber } from "../isNumber/isNumber";
import { isObject } from "../isObject/isObject";
import { isStrictObject } from "../isStrictObject/isStrictObject";
import { isString } from "../isString/isString";
import { isPick } from "./isPick";

describe("isPick", () => {
  const userShape = {
    id: isNumber(),
    name: isString(),
    active: isBoolean(),
  };

  const isUserSummary = isPick(userShape, ["id", "name"]);

  it("should validate only the picked keys", () => {
    const sample: TypeOf<typeof isUserSummary> = { id: 1, name: "Ada" };
    expect(isUserSummary(sample)).toBe(true);
    expect(isUserSummary({ id: 1, name: "Ada", active: "ignored" })).toBe(true);
  });

  it("should reject missing or invalid picked keys and non-objects", () => {
    expect(isUserSummary({ id: 1 })).toBe(false);
    expect(isUserSummary({ id: "1", name: "Ada" })).toBe(false);
    expect(isUserSummary(null)).toBe(false);
    expect(isUserSummary([])).toBe(false);
  });

  it("should accept loose and strict ObjectGuards and preserve strictness", () => {
    const looseUser = isObject(userShape);
    const strictUser = isStrictObject(userShape);

    const loosePicked = isPick(looseUser, ["id", "name"]);
    const strictPicked = isPick(strictUser, ["id", "name"]);

    expect(loosePicked.strict).toBe(false);
    expect(Object.keys(loosePicked.shape)).toEqual(["id", "name"]);
    expect(loosePicked({ id: 1, name: "Ada", active: "ignored" })).toBe(true);

    expect(strictPicked.strict).toBe(true);
    expect(Object.keys(strictPicked.shape)).toEqual(["id", "name"]);
    expect(strictPicked({ id: 1, name: "Ada" })).toBe(true);
    expect(strictPicked({ id: 1, name: "Ada", active: true })).toBe(false);
  });
});
