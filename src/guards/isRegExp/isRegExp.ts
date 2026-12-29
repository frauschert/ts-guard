import type { Guard } from "../types";

const regExpGuard: Guard<RegExp> = (value: unknown): value is RegExp => value instanceof RegExp;

export function isRegExp(): Guard<RegExp> {
  return regExpGuard;
}
