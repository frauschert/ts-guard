import type { Guard } from "../types";

const mapSizeGetter = Object.getOwnPropertyDescriptor(Map.prototype, "size")?.get;
const mapEntries = Map.prototype.entries;

function isMapObject(value: unknown): value is Map<unknown, unknown> {
  if (value instanceof Map) {
    return true;
  }

  if (typeof value !== "object" || value === null || !mapSizeGetter) {
    return false;
  }

  try {
    return typeof mapSizeGetter.call(value) === "number";
  } catch {
    return false;
  }
}

export function isMap<K, V>(keyGuard: Guard<K>, valueGuard: Guard<V>): Guard<Map<K, V>> {
  return (value: unknown): value is Map<K, V> => {
    if (!isMapObject(value)) {
      return false;
    }

    for (const [key, val] of mapEntries.call(value)) {
      if (!keyGuard(key) || !valueGuard(val)) {
        return false;
      }
    }

    return true;
  };
}
