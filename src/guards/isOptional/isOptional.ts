import type { Guard } from "../types";
import { isUndefined } from "../isUndefined/isUndefined";

const checkUndefined = isUndefined();

export function isOptional<T>(guard: Guard<T>): Guard<T | undefined> {
  return (x: unknown): x is T | undefined => checkUndefined(x) || guard(x);
}
