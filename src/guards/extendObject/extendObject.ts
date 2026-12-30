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

export function extendObject<A extends Record<string, unknown>, B extends Record<string, unknown>>(
  base: ObjectShapeSource<A>,
  extension: PropertyGuards<B>,
): ObjectGuard<MergeShapes<A, B>> {
  const { shape: baseShape, strict } = resolveObjectSource(base);
  const merged: Record<string, Guard<unknown>> = {};

  for (const [key, propGuard] of Object.entries(baseShape)) {
    setOwnProperty(merged, key, propGuard as Guard<unknown>);
  }

  for (const [key, propGuard] of Object.entries(extension)) {
    setOwnProperty(merged, key, propGuard as Guard<unknown>);
  }

  return createObjectGuard(merged as PropertyGuards<MergeShapes<A, B>>, strict);
}
