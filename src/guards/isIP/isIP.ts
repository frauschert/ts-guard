import type { Guard } from "../types";

export interface IPConstraints {
  version?: 4 | 6;
}

const DIGITS_ONLY = /^\d+$/;
const IPV6_GROUP = /^[0-9a-fA-F]{1,4}$/;

function checkIPv4(value: string): boolean {
  if (value.length < 7 || value.length > 15) {
    return false;
  }

  const parts = value.split(".");
  if (parts.length !== 4) {
    return false;
  }

  for (const part of parts) {
    if (part.length === 0 || part.length > 3 || !DIGITS_ONLY.test(part)) {
      return false;
    }
    if (part.length > 1 && part.charCodeAt(0) === 48) {
      return false;
    }
    const num = Number(part);
    if (num > 255) {
      return false;
    }
  }

  return true;
}

function countIPv6Groups(segment: string, allowTrailingIPv4: boolean): number {
  if (segment.length === 0) {
    return 0;
  }

  const parts = segment.split(":");
  let count = 0;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (allowTrailingIPv4 && i === parts.length - 1 && part.includes(".")) {
      if (!checkIPv4(part)) {
        return -1;
      }
      count += 2;
      continue;
    }

    if (!IPV6_GROUP.test(part)) {
      return -1;
    }
    count += 1;
  }

  return count;
}

function checkIPv6(value: string): boolean {
  if (value.length < 2 || value.length > 45) {
    return false;
  }

  const doubleColonIndex = value.indexOf("::");
  if (doubleColonIndex === -1) {
    return countIPv6Groups(value, true) === 8;
  }

  if (value.indexOf("::", doubleColonIndex + 2) !== -1) {
    return false;
  }

  const left = value.slice(0, doubleColonIndex);
  const right = value.slice(doubleColonIndex + 2);

  const leftCount = countIPv6Groups(left, false);
  if (leftCount === -1) {
    return false;
  }

  const rightCount = countIPv6Groups(right, true);
  if (rightCount === -1) {
    return false;
  }

  return leftCount + rightCount < 8;
}

const ipv4Guard: Guard<string> = (value: unknown): value is string => typeof value === "string" && checkIPv4(value);

const ipv6Guard: Guard<string> = (value: unknown): value is string => typeof value === "string" && checkIPv6(value);

const ipGuard: Guard<string> = (value: unknown): value is string =>
  typeof value === "string" && (checkIPv4(value) || checkIPv6(value));

export function isIPv4(): Guard<string> {
  return ipv4Guard;
}

export function isIPv6(): Guard<string> {
  return ipv6Guard;
}

export function isIP(constraints?: IPConstraints): Guard<string> {
  if (constraints?.version === 4) {
    return ipv4Guard;
  }
  if (constraints?.version === 6) {
    return ipv6Guard;
  }
  return ipGuard;
}
