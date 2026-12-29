import type { Guard } from "../types";

const objectToString = Object.prototype.toString;
const regExpSourceGetter = Object.getOwnPropertyDescriptor(RegExp.prototype, "source")?.get;

const regExpGuard: Guard<RegExp> = (value: unknown): value is RegExp => {
  if (value instanceof RegExp) {
    return true;
  }

  if (typeof value !== "object" || value === null || objectToString.call(value) !== "[object RegExp]") {
    return false;
  }

  if (!regExpSourceGetter) {
    return false;
  }

  try {
    return typeof regExpSourceGetter.call(value) === "string";
  } catch {
    return false;
  }
};

export function isRegExp(): Guard<RegExp> {
  return regExpGuard;
}
