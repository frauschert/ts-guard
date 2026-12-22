import type { AsyncGuard, Guard } from "../types";
import { isPromise } from "../isPromise/isPromise";

export function isPromiseOf<T>(valueGuard: Guard<T>): AsyncGuard {
  const checkPromise = isPromise();

  return async (value: unknown): Promise<boolean> => {
    if (!checkPromise(value)) {
      return false;
    }

    let resolvedValue: unknown;
    try {
      resolvedValue = await value;
    } catch {
      return false;
    }

    return valueGuard(resolvedValue);
  };
}
