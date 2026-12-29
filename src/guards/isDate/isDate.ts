import type { Guard } from "../types";

const dateGetTime = Date.prototype.getTime;

const dateGuard: Guard<Date> = (value: unknown): value is Date => {
  if (value instanceof Date) {
    return !Number.isNaN(dateGetTime.call(value));
  }

  if (typeof value !== "object" || value === null) {
    return false;
  }

  try {
    return !Number.isNaN(dateGetTime.call(value));
  } catch {
    return false;
  }
};

export function isDate(): Guard<Date> {
  return dateGuard;
}
