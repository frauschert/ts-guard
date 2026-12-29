import type { Guard } from "../types";

export function isNullish<T>(guard: Guard<T>): Guard<T | null | undefined> {
  return (x: unknown): x is T | null | undefined => x === null || x === undefined || guard(x);
}
