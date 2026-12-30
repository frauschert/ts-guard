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

export interface ObjectGuard<T extends Record<string, unknown>> extends Guard<InferredObject<T>> {
  readonly shape: Readonly<PropertyGuards<T>>;
  readonly strict: boolean;
}

export type ObjectShapeSource<T extends Record<string, unknown>> = PropertyGuards<T> | ObjectGuard<T>;

export type MergeShapes<A extends Record<string, unknown>, B extends Record<string, unknown>> = Simplify<
  Omit<A, keyof B> & B
>;

export type PartialShape<T extends Record<string, unknown>> = { [K in keyof T]: T[K] | undefined };

const hasOwn = Object.prototype.hasOwnProperty;
const objectToString = Object.prototype.toString;

export function isObjectCandidate(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x) && objectToString.call(x) === "[object Object]";
}

export function setOwnProperty(target: Record<string, Guard<unknown>>, key: string, guard: Guard<unknown>): void {
  Object.defineProperty(target, key, {
    value: guard,
    enumerable: true,
    writable: true,
    configurable: true,
  });
}

const objectGuardCheck: Guard<ObjectGuard<Record<string, unknown>>> = (
  value: unknown,
): value is ObjectGuard<Record<string, unknown>> => {
  if (typeof value !== "function") {
    return false;
  }

  const candidate = value as Partial<ObjectGuard<Record<string, unknown>>>;
  return typeof candidate.shape === "object" && candidate.shape !== null && typeof candidate.strict === "boolean";
};

export function isObjectGuard(): Guard<ObjectGuard<Record<string, unknown>>> {
  return objectGuardCheck;
}

export function resolveObjectSource<T extends Record<string, unknown>>(
  source: ObjectShapeSource<T>,
): { shape: PropertyGuards<T>; strict: boolean } {
  if (objectGuardCheck(source)) {
    return {
      shape: source.shape as PropertyGuards<T>,
      strict: source.strict,
    };
  }
  return {
    shape: source,
    strict: false,
  };
}

export function createObjectGuard<T extends Record<string, unknown>>(
  propertyGuards: PropertyGuards<T>,
  strict: boolean,
): ObjectGuard<T> {
  const entries = Object.entries(propertyGuards) as [string, Guard<unknown>][];
  const shapeCopy: Record<string, Guard<unknown>> = {};

  for (const [key, propGuard] of entries) {
    setOwnProperty(shapeCopy, key, propGuard);
  }

  const frozenShape = Object.freeze(shapeCopy) as Readonly<PropertyGuards<T>>;
  const allowedKeys = strict ? new Set(entries.map(([key]) => key)) : undefined;

  const guard = ((x: unknown): x is InferredObject<T> => {
    if (!isObjectCandidate(x)) {
      return false;
    }

    if (allowedKeys) {
      for (const key of Object.keys(x)) {
        if (!allowedKeys.has(key)) {
          return false;
        }
      }
    }

    for (const [key, propGuard] of entries) {
      const propValue = hasOwn.call(x, key) ? x[key] : undefined;
      if (!propGuard(propValue)) {
        return false;
      }
    }

    return true;
  }) as ObjectGuard<T>;

  Object.defineProperties(guard, {
    shape: {
      value: frozenShape,
      enumerable: true,
      writable: false,
      configurable: false,
    },
    strict: {
      value: strict,
      enumerable: true,
      writable: false,
      configurable: false,
    },
  });

  return guard;
}

export function isObject<T extends Record<string, unknown>>(source: ObjectShapeSource<T>): ObjectGuard<T> {
  const { shape } = resolveObjectSource(source);
  return createObjectGuard(shape, false);
}
