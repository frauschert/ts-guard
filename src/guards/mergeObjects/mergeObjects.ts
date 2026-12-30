import type { Guard } from "../types";
import {
  type MergeShapes,
  type ObjectGuard,
  type ObjectShapeSource,
  type PropertyGuards,
  createObjectGuard,
  resolveObjectSource,
  setOwnProperty,
} from "../isObject/isObject";

export function mergeObjects<A extends Record<string, unknown>, B extends Record<string, unknown>>(
  first: ObjectShapeSource<A>,
  second: ObjectShapeSource<B>,
): ObjectGuard<MergeShapes<A, B>> {
  const { shape: firstShape, strict: firstStrict } = resolveObjectSource(first);
  const { shape: secondShape, strict: secondStrict } = resolveObjectSource(second);
  const merged: Record<string, Guard<unknown>> = {};

  for (const [key, propGuard] of Object.entries(firstShape)) {
    setOwnProperty(merged, key, propGuard as Guard<unknown>);
  }

  for (const [key, propGuard] of Object.entries(secondShape)) {
    setOwnProperty(merged, key, propGuard as Guard<unknown>);
  }

  return createObjectGuard(merged as PropertyGuards<MergeShapes<A, B>>, firstStrict || secondStrict);
}
