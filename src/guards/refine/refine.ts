import type { Guard } from "../types";

export function refine<T, U extends T>(guard: Guard<T>, predicate: (value: T) => value is U): Guard<U>;
export function refine<T>(guard: Guard<T>, predicate: (value: T) => boolean): Guard<T>;
export function refine<T>(guard: Guard<T>, predicate: (value: T) => boolean): Guard<T> {
  return (value: unknown): value is T => guard(value) && predicate(value);
}
