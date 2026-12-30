import type { Guard } from "../types";

const asyncIterableGuard: Guard<AsyncIterable<unknown>> = (value: unknown): value is AsyncIterable<unknown> =>
  value !== null &&
  value !== undefined &&
  typeof (value as { [Symbol.asyncIterator]?: unknown })[Symbol.asyncIterator] === "function";

export function isAsyncIterable(): Guard<AsyncIterable<unknown>> {
  return asyncIterableGuard;
}
