import type { Guard } from "../types";

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const uuidGuard: Guard<string> = (value: unknown): value is string =>
  typeof value === "string" && uuidRegex.test(value);

export function isUUID(): Guard<string> {
  return uuidGuard;
}
