import type { Guard } from "../types";
import { isOptional } from "../isOptional/isOptional";
import {
  type ObjectGuard,
  type ObjectShapeSource,
  type PartialShape,
  type PropertyGuards,
  createObjectGuard,
  resolveObjectSource,
  setOwnProperty,
} from "../isObject/isObject";

export function isPartial<T extends Record<string, unknown>>(
  source: ObjectShapeSource<T>,
): ObjectGuard<PartialShape<T>> {
  const { shape, strict } = resolveObjectSource(source);
  const partialShape: Record<string, Guard<unknown>> = {};

  for (const [key, propGuard] of Object.entries(shape)) {
    setOwnProperty(partialShape, key, isOptional(propGuard as Guard<unknown>));
  }

  return createObjectGuard(partialShape as PropertyGuards<PartialShape<T>>, strict);
}
