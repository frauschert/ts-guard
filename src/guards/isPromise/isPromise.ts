import type { Guard } from "../types";

export function isPromise(): Guard<Promise<unknown>> {
  return (value: unknown): value is Promise<unknown> => {
    if (value instanceof Promise) {
      return true;
    }

    return (
      typeof value === "object" &&
      value !== null &&
      typeof (value as { then?: unknown }).then === "function" &&
      typeof (value as { catch?: unknown }).catch === "function"
    );
  };
}
