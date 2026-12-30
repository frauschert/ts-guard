import type { Guard } from "../types";

const iterableGuard: Guard<Iterable<unknown>> = (value: unknown): value is Iterable<unknown> =>
  value !== null &&
  value !== undefined &&
  typeof (value as { [Symbol.iterator]?: unknown })[Symbol.iterator] === "function";

export function isIterable(): Guard<Iterable<unknown>> {
  return iterableGuard;
}
