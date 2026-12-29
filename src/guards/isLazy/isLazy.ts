import type { Guard } from "../types";

export function isLazy<T>(getGuard: () => Guard<T>): Guard<T> {
  let cachedGuard: Guard<T> | undefined;

  return (value: unknown): value is T => {
    if (cachedGuard === undefined) {
      cachedGuard = getGuard();
    }
    return cachedGuard(value);
  };
}
