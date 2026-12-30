import type { Guard } from "../types";
import { isValidCalendarDate } from "../isISODate/isISODate";

export interface ISODateTimeConstraints {
  requireTimezone?: boolean;
  allowOffset?: boolean;
}

const ISO_DATETIME_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(?:(Z)|([+-])(\d{2}):(\d{2}))?$/;

function checkISODateTime(value: unknown, requireTimezone: boolean, allowOffset: boolean): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const match = ISO_DATETIME_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  if (!isValidCalendarDate(Number(match[1]), Number(match[2]), Number(match[3]))) {
    return false;
  }

  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  if (hour > 23 || minute > 59 || second > 59) {
    return false;
  }

  const hasZ = match[8] !== undefined;
  const hasOffset = match[9] !== undefined;

  if (requireTimezone && !hasZ && !hasOffset) {
    return false;
  }

  if (hasOffset) {
    if (!allowOffset) {
      return false;
    }
    const offsetHour = Number(match[10]);
    const offsetMinute = Number(match[11]);
    if (offsetHour > 23 || offsetMinute > 59) {
      return false;
    }
  }

  return true;
}

const defaultISODateTimeGuard: Guard<string> = (value: unknown): value is string => checkISODateTime(value, true, true);

export function isISODateTime(constraints?: ISODateTimeConstraints): Guard<string> {
  if (!constraints) {
    return defaultISODateTimeGuard;
  }

  const requireTimezone = constraints.requireTimezone ?? true;
  const allowOffset = constraints.allowOffset ?? true;

  if (requireTimezone && allowOffset) {
    return defaultISODateTimeGuard;
  }

  return (value: unknown): value is string => checkISODateTime(value, requireTimezone, allowOffset);
}
