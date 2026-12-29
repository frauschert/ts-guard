import type { Guard } from "../types";
import { type InferredObject, type PropertyGuards, type Simplify, isObjectCandidate } from "../isObject/isObject";

const hasOwn = Object.prototype.hasOwnProperty;

export function isPartial<T extends Record<string, unknown>>(
  propertyGuards: PropertyGuards<T>,
): Guard<Simplify<Partial<InferredObject<T>>>> {
  const entries = Object.entries(propertyGuards) as [string, Guard<unknown>][];

  return (x: unknown): x is Simplify<Partial<InferredObject<T>>> => {
    if (!isObjectCandidate(x)) {
      return false;
    }

    for (const [key, propGuard] of entries) {
      if (hasOwn.call(x, key) && x[key] !== undefined && !propGuard(x[key])) {
        return false;
      }
    }

    return true;
  };
}
