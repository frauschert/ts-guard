import type { Guard } from "../types";

const undefinedGuard: Guard<undefined> = (x: unknown): x is undefined => x === undefined;

export function isUndefined(): Guard<undefined> {
  return undefinedGuard;
}
