import type { Guard } from "../types";

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAYS_IN_MONTH = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1) {
    return false;
  }

  let maxDay = DAYS_IN_MONTH[month];
  if (month === 2 && ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)) {
    maxDay = 29;
  }

  return day <= maxDay;
}

const isoDateGuard: Guard<string> = (value: unknown): value is string => {
  if (typeof value !== "string") {
    return false;
  }

  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  return isValidCalendarDate(Number(match[1]), Number(match[2]), Number(match[3]));
};

export function isISODate(): Guard<string> {
  return isoDateGuard;
}
