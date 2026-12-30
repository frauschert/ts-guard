import type { Guard } from "../types";

const SEMVER_PATTERN =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const semVerGuard: Guard<string> = (value: unknown): value is string =>
  typeof value === "string" && SEMVER_PATTERN.test(value);

export function isSemVer(): Guard<string> {
  return semVerGuard;
}
