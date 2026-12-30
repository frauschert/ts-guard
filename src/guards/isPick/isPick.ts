import type { Guard } from "../types";
import {
  type ObjectGuard,
  type ObjectShapeSource,
  type PropertyGuards,
  createObjectGuard,
  resolveObjectSource,
  setOwnProperty,
} from "../isObject/isObject";

const hasOwn = Object.prototype.hasOwnProperty;

export function isPick<T extends Record<string, unknown>, K extends keyof T>(
  source: ObjectShapeSource<T>,
  keys: readonly K[],
): ObjectGuard<Pick<T, K>> {
  const { shape, strict } = resolveObjectSource(source);
  const picked: Record<string, Guard<unknown>> = {};

  for (const key of keys) {
    const k = key as string;
    if (hasOwn.call(shape, k)) {
      setOwnProperty(picked, k, shape[key] as Guard<unknown>);
    }
  }

  return createObjectGuard(picked as PropertyGuards<Pick<T, K>>, strict);
}
