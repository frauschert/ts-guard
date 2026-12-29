import type { TypeOf } from "../types";
import { isBoolean } from "../isBoolean/isBoolean";
import { isNumber } from "../isNumber/isNumber";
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
});
