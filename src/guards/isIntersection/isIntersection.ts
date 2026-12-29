import type { Guard, TypeOf } from "../types";
import type { UnionToIntersection } from "../../types";

type Intersection<T> = T extends readonly Guard<unknown>[] ? UnionToIntersection<TypeOf<T[number]>> : never;

export function isIntersection<T extends readonly [Guard<unknown>, ...Guard<unknown>[]]>(
  guards: T,
): Guard<Intersection<T>> {
  return (x: unknown): x is Intersection<T> => guards.every((guard) => guard(x));
}
