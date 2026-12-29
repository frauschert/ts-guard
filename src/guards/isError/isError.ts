import type { Guard } from "../types";

const errorGuard: Guard<Error> = (value: unknown): value is Error => value instanceof Error;

export function isError(): Guard<Error> {
  return errorGuard;
}
