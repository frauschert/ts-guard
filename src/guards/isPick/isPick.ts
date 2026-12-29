import type { Guard } from "../types";
import { type InferredObject, type PropertyGuards, isObject } from "../isObject/isObject";

const hasOwn = Object.prototype.hasOwnProperty;

export function isPick<T extends Record<string, unknown>, K extends keyof T>(
  propertyGuards: PropertyGuards<T>,
  keys: readonly K[],
): Guard<InferredObject<Pick<T, K>>> {
  const picked: Record<string, Guard<unknown>> = {};

  for (const key of keys) {
    const k = key as string;
    if (hasOwn.call(propertyGuards, k)) {
      picked[k] = propertyGuards[key] as Guard<unknown>;
    }
  }

  return isObject(picked) as Guard<InferredObject<Pick<T, K>>>;
}
