import type { Guard } from "../types";

const functionGuard: Guard<Function> = (value: unknown): value is Function => typeof value === "function";

export function isFunction(): Guard<Function> {
  return functionGuard;
}
