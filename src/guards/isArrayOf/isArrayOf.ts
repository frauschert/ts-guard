import type { Guard } from "../types";

export interface ArrayConstraints {
  minLength?: number;
  maxLength?: number;
  unique?: boolean;
}

const hasOwn = Object.prototype.hasOwnProperty;

const isArrayOf =
  <A>(itemGuard: Guard<A>, constraints?: ArrayConstraints): Guard<A[]> =>
  (x: unknown): x is A[] => {
    if (!Array.isArray(x)) {
      return false;
    }

    if (constraints) {
      if (constraints.minLength !== undefined && x.length < constraints.minLength) {
        return false;
      }

      if (constraints.maxLength !== undefined && x.length > constraints.maxLength) {
        return false;
      }
    }

    const seen = constraints?.unique ? new Set<unknown>() : undefined;

    for (let i = 0; i < x.length; i++) {
      if (!hasOwn.call(x, i)) {
        return false;
      }

      const item = x[i];
      if (!itemGuard(item)) {
        return false;
      }

      if (seen) {
        if (seen.has(item)) {
          return false;
        }
        seen.add(item);
      }
    }

    return true;
  };

export { isArrayOf };
