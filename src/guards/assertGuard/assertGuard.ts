import type { Guard } from "../types";

export function assertGuard<T>(guard: Guard<T>, value: unknown, message?: string): asserts value is T {
  if (!guard(value)) {
    throw new TypeError(message ?? "Value failed type guard assertion");
  }
}
