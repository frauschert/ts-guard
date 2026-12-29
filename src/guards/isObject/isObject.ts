import type { Guard } from "../types";

export type PropertyGuards<T extends Record<string, unknown>> = {
  [K in keyof T]-?: Guard<T[K]>;
};

export type Simplify<T> = { [K in keyof T]: T[K] } & {};

export type InferredObject<T extends Record<string, unknown>> = Simplify<
  { [K in keyof T as undefined extends T[K] ? never : K]: T[K] } & {
    [K in keyof T as undefined extends T[K] ? K : never]?: T[K];
  }
>;

const hasOwn = Object.prototype.hasOwnProperty;
const objectToString = Object.prototype.toString;

export function isObjectCandidate(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x) && objectToString.call(x) === "[object Object]";
}

const isObject = <T extends Record<string, unknown>>(propertyGuards: PropertyGuards<T>): Guard<InferredObject<T>> => {
  const entries = Object.entries(propertyGuards) as [string, Guard<unknown>][];

  return (x: unknown): x is InferredObject<T> => {
    if (!isObjectCandidate(x)) {
      return false;
    }

    for (const [key, propGuard] of entries) {
      const propValue = hasOwn.call(x, key) ? x[key] : undefined;
      if (!propGuard(propValue)) {
        return false;
      }
    }

    return true;
  };
};

export { isObject };
