import type { EnumLike } from "../../types";
import type { Guard } from "../types";

const hasOwn = Object.prototype.hasOwnProperty;

export function isEnum<T extends EnumLike>(e: T): Guard<T[keyof T]> {
  const validValues = new Set<string | number>();

  for (const key of Object.keys(e)) {
    const value = e[key];
    const isReverseMapping =
      typeof value === "string" && hasOwn.call(e, value) && typeof e[value] === "number" && String(e[value]) === key;

    if (!isReverseMapping) {
      validValues.add(value);
    }
  }

  return (x: unknown): x is T[keyof T] => (typeof x === "string" || typeof x === "number") && validValues.has(x);
}
