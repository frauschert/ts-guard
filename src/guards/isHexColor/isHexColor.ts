import type { Guard } from "../types";

const hexColorRegex = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const hexColorGuard: Guard<string> = (value: unknown): value is string =>
  typeof value === "string" && hexColorRegex.test(value);

export function isHexColor(): Guard<string> {
  return hexColorGuard;
}
