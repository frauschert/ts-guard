import type { Guard } from "../types";

export type UUIDVersion = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface UUIDConstraints {
  version?: UUIDVersion;
  allowNil?: boolean;
  allowMax?: boolean;
}

const NIL_UUID = "00000000-0000-0000-0000-000000000000";
const MAX_UUID = "ffffffff-ffff-ffff-ffff-ffffffffffff";
const defaultUuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const uuidGuard: Guard<string> = (value: unknown): value is string =>
  typeof value === "string" && defaultUuidRegex.test(value);

export function isUUID(constraints?: UUIDConstraints): Guard<string> {
  if (!constraints) {
    return uuidGuard;
  }

  const pattern =
    constraints.version !== undefined
      ? new RegExp(`^[0-9a-f]{8}-[0-9a-f]{4}-${constraints.version}[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`, "i")
      : defaultUuidRegex;

  return (value: unknown): value is string => {
    if (typeof value !== "string") {
      return false;
    }

    if (constraints.allowNil && value === NIL_UUID) {
      return true;
    }

    if (constraints.allowMax && value.toLowerCase() === MAX_UUID) {
      return true;
    }

    return pattern.test(value);
  };
}
