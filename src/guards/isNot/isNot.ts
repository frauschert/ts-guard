import type { Guard } from "../types";

export function isNot<T>(guard: Guard<T>): <U>(x: U) => x is Exclude<U, T> {
  return <U>(x: U): x is Exclude<U, T> => !guard(x);
}
