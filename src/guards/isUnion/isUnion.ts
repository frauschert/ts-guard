import type { Guard, TypeOf } from "../types";

export function isUnion<T extends readonly [Guard<unknown>, ...Guard<unknown>[]]>(guards: T): Guard<TypeOf<T[number]>> {
  return (x: unknown): x is TypeOf<T[number]> => guards.some((guard) => guard(x));
}
