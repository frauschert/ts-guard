import { type ObjectGuard, type ObjectShapeSource, createObjectGuard, resolveObjectSource } from "../isObject/isObject";

export function isStrictObject<T extends Record<string, unknown>>(source: ObjectShapeSource<T>): ObjectGuard<T> {
  const { shape } = resolveObjectSource(source);
  return createObjectGuard(shape, true);
}
