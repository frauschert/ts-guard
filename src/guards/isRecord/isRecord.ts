import type { Guard } from "../types";
import { isPlainObject } from "../isPlainObject/isPlainObject";

export type RecordType<K extends string, V> = string extends K ? Record<K, V> : Partial<Record<K, V>>;

const checkPlainObject = isPlainObject();

export function isRecord<T>(valueGuard: Guard<T>): Guard<Record<string, T>>;
export function isRecord<K extends string, V>(keyGuard: Guard<K>, valueGuard: Guard<V>): Guard<RecordType<K, V>>;
export function isRecord<K extends string, V>(
  keyOrValueGuard: Guard<K> | Guard<V>,
  valueGuardOrUndefined?: Guard<V>,
): Guard<Record<string, V> | RecordType<K, V>> {
  if (valueGuardOrUndefined !== undefined) {
    const keyGuard = keyOrValueGuard as Guard<K>;
    const valueGuard = valueGuardOrUndefined;

    return (x: unknown): x is RecordType<K, V> => {
      if (!checkPlainObject(x)) {
        return false;
      }

      for (const [k, v] of Object.entries(x)) {
        if (!keyGuard(k) || !valueGuard(v)) {
          return false;
        }
      }

      return true;
    };
  }

  const valueGuard = keyOrValueGuard as Guard<V>;
  return (x: unknown): x is Record<string, V> => {
    if (!checkPlainObject(x)) {
      return false;
    }

    for (const v of Object.values(x)) {
      if (!valueGuard(v)) {
        return false;
      }
    }

    return true;
  };
}
