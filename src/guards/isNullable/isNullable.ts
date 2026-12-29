import type { Guard } from "../types";

export function isNullable<T>(guard: Guard<T>): Guard<T | null> {
  return (x: unknown): x is T | null => x === null || guard(x);
}
