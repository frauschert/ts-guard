import type { Guard } from "../types";
import { type ArrayConstraints, isArrayOf } from "../isArrayOf/isArrayOf";

export type NonEmptyArray<T> = [T, ...T[]];

export function isNonEmptyArray<A>(itemGuard: Guard<A>, constraints?: ArrayConstraints): Guard<NonEmptyArray<A>> {
  const minLength = Math.max(1, constraints?.minLength ?? 1);
  return isArrayOf(itemGuard, { ...constraints, minLength }) as Guard<NonEmptyArray<A>>;
}
