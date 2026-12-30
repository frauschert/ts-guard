import { type ErrorMessage, formatGuardError } from "../../utils/parse";
import type { Guard } from "../types";

export function assertGuard<T>(guard: Guard<T>, value: unknown, message?: ErrorMessage): asserts value is T {
  if (!guard(value)) {
    throw formatGuardError(guard, value, message, "Value failed type guard assertion");
  }
}
