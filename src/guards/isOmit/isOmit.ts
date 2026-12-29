import type { Guard } from "../types";
import { type InferredObject, type PropertyGuards, type Simplify, isObject } from "../isObject/isObject";

export function isOmit<T extends Record<string, unknown>, K extends keyof T>(
  propertyGuards: PropertyGuards<T>,
  keys: readonly K[],
): Guard<Simplify<Omit<InferredObject<T>, K>>> {
  const omitted = new Set<string>(keys.map((key) => String(key)));
  const remaining: Record<string, Guard<unknown>> = {};

  for (const [key, propGuard] of Object.entries(propertyGuards)) {
    if (!omitted.has(key)) {
      remaining[key] = propGuard as Guard<unknown>;
    }
  }

  return isObject(remaining) as Guard<Simplify<Omit<InferredObject<T>, K>>>;
}
