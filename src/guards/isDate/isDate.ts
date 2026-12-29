import type { Guard } from "../types";

const dateGuard: Guard<Date> = (value: unknown): value is Date =>
  value instanceof Date && !Number.isNaN(value.getTime());

export function isDate(): Guard<Date> {
  return dateGuard;
}
