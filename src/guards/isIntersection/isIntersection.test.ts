import type { TypeOf } from "../types";
import { isIntersection } from "./isIntersection";
import { isObject } from "../isObject/isObject";
import { isString } from "../isString/isString";
import { isNumber } from "../isNumber/isNumber";

describe("isIntersection", () => {
  test("should return true", () => {
    const isPerson = isObject({ name: isString(), age: isNumber() });
    const isAddress = isObject({ address: isString() });
    const isPersonAndAddress = isIntersection([isPerson, isAddress]);
    const value: unknown = { name: "John Doe", age: 42, address: "Some street 1" };
    expect(isPersonAndAddress(value)).toBeTruthy();
  });
  test("should return false", () => {
    const isPerson = isObject({ name: isString(), age: isNumber() });
    const isAddress = isObject({ address: isString() });
    const isPersonAndAddress = isIntersection([isPerson, isAddress]);
    const value: unknown = { name: "John Doe", age: 42 };
    expect(isPersonAndAddress(value)).toBeFalsy();
  });
  test("should return false for invalid age type", () => {
    const isPerson = isObject({ name: isString(), age: isNumber() });
    const isAddress = isObject({ address: isString() });
    const isPersonAndAddress = isIntersection([isPerson, isAddress]);
    const value: unknown = { name: "John Doe", age: "not a number", address: "Some street 1" };
    expect(isPersonAndAddress(value)).toBeFalsy();
  });
  test("should support readonly tuples (as const) with full type inference", () => {
    const isPerson = isObject({ name: isString(), age: isNumber() });
    const isAddress = isObject({ address: isString() });
    const isPersonAndAddress = isIntersection([isPerson, isAddress] as const);

    const sample: TypeOf<typeof isPersonAndAddress> = {
      name: "Ada",
      age: 30,
      address: "1 Main St",
    };

    expect(isPersonAndAddress(sample)).toBe(true);
    expect(isPersonAndAddress({ name: "Ada", age: 30 })).toBe(false);
    expect(isPersonAndAddress({ name: "Ada", age: "30", address: "1 Main St" })).toBe(false);

    const value: unknown = sample;
    if (isPersonAndAddress(value)) {
      const name: string = value.name;
      const age: number = value.age;
      const address: string = value.address;
      expect({ name, age, address }).toEqual(sample);
    }
  });
  test("should support 3+ guards in a readonly tuple", () => {
    const isPerson = isObject({ name: isString(), age: isNumber() });
    const isAddress = isObject({ address: isString() });
    const isRole = isObject({ role: isString() });
    const guards = [isPerson, isAddress, isRole] as const;
    const isFullProfile = isIntersection(guards);

    const profile: TypeOf<typeof isFullProfile> = {
      name: "Grace",
      age: 37,
      address: "2 Oak Ave",
      role: "admin",
    };

    expect(isFullProfile(profile)).toBe(true);
    expect(isFullProfile({ name: "Grace", age: 37, address: "2 Oak Ave" })).toBe(false);
  });
});
