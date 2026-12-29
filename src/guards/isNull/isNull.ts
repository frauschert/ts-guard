import type { Guard } from "../types";

const nullGuard: Guard<null> = (x: unknown): x is null => x === null;

export function isNull(): Guard<null> {
  return nullGuard;
}
