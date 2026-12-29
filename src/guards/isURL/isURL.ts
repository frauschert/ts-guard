import type { Guard } from "../types";

const urlGuard: Guard<URL> = (value: unknown): value is URL => value instanceof URL;

export function isURL(): Guard<URL> {
  return urlGuard;
}
