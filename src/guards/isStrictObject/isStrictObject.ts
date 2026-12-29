import type { Guard } from "../types";
import { type InferredObject, type PropertyGuards, isObjectCandidate } from "../isObject/isObject";

const hasOwn = Object.prototype.hasOwnProperty;

export function isStrictObject<T extends Record<string, unknown>>(
  propertyGuards: PropertyGuards<T>,
): Guard<InferredObject<T>> {
  const entries = Object.entries(propertyGuards) as [string, Guard<unknown>][];
  const allowedKeys = new Set(entries.map(([key]) => key));

  return (x: unknown): x is InferredObject<T> => {
    if (!isObjectCandidate(x)) {
      return false;
    }

    for (const key of Object.keys(x)) {
      if (!allowedKeys.has(key)) {
        return false;
      }
    }

    for (const [key, propGuard] of entries) {
      const propValue = hasOwn.call(x, key) ? x[key] : undefined;
      if (!propGuard(propValue)) {
        return false;
      }
    }

    return true;
  };
}
