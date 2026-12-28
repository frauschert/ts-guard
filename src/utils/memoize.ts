import type { Guard } from "../guards/types";

export interface MemoizeOptions {
  maxSize?: number;
  keyFn?: (value: unknown) => string;
}

function getFromLru<K>(cache: Map<K, boolean>, key: K): boolean | undefined {
  if (!cache.has(key)) {
    return undefined;
  }

  const cached = cache.get(key)!;
  cache.delete(key);
  cache.set(key, cached);
  return cached;
}

function setInLru<K>(cache: Map<K, boolean>, key: K, value: boolean, maxEntries: number): void {
  if (cache.has(key)) {
    cache.delete(key);
  } else if (cache.size >= maxEntries) {
    const oldest = cache.keys().next();
    if (!oldest.done) {
      cache.delete(oldest.value);
    }
  }

  cache.set(key, value);
}

function isWeakMapKey(value: unknown): value is object {
  return (typeof value === "object" && value !== null) || typeof value === "function";
}

export function memoize<T>(guard: Guard<T>, options: MemoizeOptions = {}): Guard<T> {
  const { maxSize = 1000, keyFn } = options;
  const limit = Number.isNaN(maxSize) ? 0 : Math.floor(maxSize);

  if (limit <= 0) {
    return (value: unknown): value is T => guard(value);
  }

  if (keyFn) {
    const keyCache = new Map<string, boolean>();

    return (value: unknown): value is T => {
      const key = keyFn(value);
      const cached = getFromLru(keyCache, key);
      if (cached !== undefined) {
        return cached;
      }

      const result = guard(value);
      setInLru(keyCache, key, result, limit);
      return result;
    };
  }

  const objectCache = new WeakMap<object, boolean>();
  const primitiveCache = new Map<unknown, boolean>();

  return (value: unknown): value is T => {
    if (isWeakMapKey(value)) {
      if (objectCache.has(value)) {
        return objectCache.get(value)!;
      }

      const result = guard(value);
      objectCache.set(value, result);
      return result;
    }

    const cached = getFromLru(primitiveCache, value);
    if (cached !== undefined) {
      return cached;
    }

    const result = guard(value);
    setInLru(primitiveCache, value, result, limit);
    return result;
  };
}
