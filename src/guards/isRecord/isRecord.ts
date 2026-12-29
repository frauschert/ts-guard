import type { Guard } from "../types";
import { isPlainObject } from "../isPlainObject/isPlainObject";

const checkPlainObject = isPlainObject();

export function isRecord<T>(valueGuard: Guard<T>): Guard<Record<string, T>> {
  return (x: unknown): x is Record<string, T> => {
    if (!checkPlainObject(x)) {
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
