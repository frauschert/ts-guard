import type { Guard } from "../types";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emailGuard: Guard<string> = (value: unknown): value is string =>
  typeof value === "string" && emailRegex.test(value);

export function isEmail(): Guard<string> {
  return emailGuard;
}
