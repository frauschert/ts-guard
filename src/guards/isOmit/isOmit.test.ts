import type { TypeOf } from "../types";
import { isBoolean } from "../isBoolean/isBoolean";
import { isNumber } from "../isNumber/isNumber";
import { isString } from "../isString/isString";
import { isOmit } from "./isOmit";

describe("isOmit", () => {
  const userShape = {
    id: isNumber(),
    name: isString(),
    password: isString(),
    active: isBoolean(),
  };

  const isPublicUser = isOmit(userShape, ["password"]);

  it("should validate all non-omitted keys", () => {
    const sample: TypeOf<typeof isPublicUser> = { id: 1, name: "Ada", active: true };
    expect(isPublicUser(sample)).toBe(true);
    expect(isPublicUser({ id: 1, name: "Ada", active: true, password: 123 })).toBe(true);
  });

  it("should reject missing or invalid remaining keys and non-objects", () => {
    expect(isPublicUser({ id: 1, name: "Ada" })).toBe(false);
    expect(isPublicUser({ id: 1, name: 42, active: true })).toBe(false);
    expect(isPublicUser(null)).toBe(false);
    expect(isPublicUser([])).toBe(false);
  });
});
