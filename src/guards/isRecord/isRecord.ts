import type { Guard } from "../types";

const objectToString = Object.prototype.toString;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const proto = Object.getPrototypeOf(value);
  if (proto === null || proto === Object.prototype) {
    return true;
  }

  return Object.getPrototypeOf(proto) === null && objectToString.call(value) === "[object Object]";
}

export function isRecord<T>(valueGuard: Guard<T>): Guard<Record<string, T>> {
  return (x: unknown): x is Record<string, T> => {
    if (!isPlainObject(x)) {
      return false;
    }

    for (const v of Object.values(x)) {
      if (!valueGuard(v)) {
        return false;
      }
    }

    return true;
  };
}
