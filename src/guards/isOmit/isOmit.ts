import type { Guard } from "../types";
import {
  type ObjectGuard,
  type ObjectShapeSource,
  type PropertyGuards,
  createObjectGuard,
  resolveObjectSource,
  setOwnProperty,
} from "../isObject/isObject";

export function isOmit<T extends Record<string, unknown>, K extends keyof T>(
  source: ObjectShapeSource<T>,
  keys: readonly K[],
): ObjectGuard<Omit<T, K>> {
  const { shape, strict } = resolveObjectSource(source);
  const omitted = new Set<string>(keys.map((key) => String(key)));
  const remaining: Record<string, Guard<unknown>> = {};

  for (const [key, propGuard] of Object.entries(shape)) {
    if (!omitted.has(key)) {
      setOwnProperty(remaining, key, propGuard as Guard<unknown>);
    }
  }

  return createObjectGuard(remaining as PropertyGuards<Omit<T, K>>, strict);
}
