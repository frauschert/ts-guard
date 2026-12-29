import type { Guard } from "../types";
import { isUndefined } from "../isUndefined/isUndefined";

const checkUndefined = isUndefined();

const isOptional =
  <T>(guard: Guard<T>): Guard<T | undefined> =>
  (x: unknown): x is T | undefined =>
    checkUndefined(x) || guard(x);

export { isOptional };
