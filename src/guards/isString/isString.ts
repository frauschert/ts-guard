import type { Guard } from "../types";

export interface StringConstraints {
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  trim?: boolean;
}

export function isString(constraints?: StringConstraints): Guard<string> {
  const rawPattern = constraints?.pattern;
  const isStatefulPattern = Boolean(rawPattern && (rawPattern.global || rawPattern.sticky));
  const pattern = rawPattern && isStatefulPattern ? new RegExp(rawPattern.source, rawPattern.flags) : rawPattern;

  return (value: unknown): value is string => {
    if (typeof value !== "string") {
      return false;
    }

    if (!constraints) {
      return true;
    }

    const stringToTest = constraints.trim ? value.trim() : value;

    if (constraints.minLength !== undefined && stringToTest.length < constraints.minLength) {
      return false;
    }

    if (constraints.maxLength !== undefined && stringToTest.length > constraints.maxLength) {
      return false;
    }

    if (pattern) {
      if (isStatefulPattern) {
        pattern.lastIndex = 0;
      }
      if (!pattern.test(stringToTest)) {
        return false;
      }
    }

    return true;
  };
}
