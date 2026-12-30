import type { Guard } from "../types";

export interface DateConstraints {
  min?: Date;
  max?: Date;
}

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

export function isDate(constraints?: DateConstraints): Guard<Date> {
  if (!constraints || (constraints.min === undefined && constraints.max === undefined)) {
    return dateGuard;
  }

  const minTime = constraints.min !== undefined ? dateGetTime.call(constraints.min) : undefined;
  const maxTime = constraints.max !== undefined ? dateGetTime.call(constraints.max) : undefined;

  return (value: unknown): value is Date => {
    if (!dateGuard(value)) {
      return false;
    }

    const time = dateGetTime.call(value);
    if (minTime !== undefined && !(time >= minTime)) {
      return false;
    }

    if (maxTime !== undefined && !(time <= maxTime)) {
      return false;
    }

    return true;
  };
}
