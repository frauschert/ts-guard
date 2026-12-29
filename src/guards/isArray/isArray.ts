import type { Guard } from "../types";

const arrayGuard: Guard<unknown[]> = (value: unknown): value is unknown[] => Array.isArray(value);

export function isArray(): Guard<unknown[]> {
  return arrayGuard;
}
