import type { Guard } from "../types";

const definedGuard: Guard<NonNullable<unknown>> = (value: unknown): value is NonNullable<unknown> =>
  value !== null && value !== undefined;

export function isDefined(): Guard<NonNullable<unknown>> {
  return definedGuard;
}
