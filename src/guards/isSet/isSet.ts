import type { Guard } from "../types";

const setSizeGetter = Object.getOwnPropertyDescriptor(Set.prototype, "size")?.get;
const setValues = Set.prototype.values;

function isSetObject(value: unknown): value is Set<unknown> {
  if (value instanceof Set) {
    return true;
  }

  if (typeof value !== "object" || value === null || !setSizeGetter) {
    return false;
  }

  try {
    return typeof setSizeGetter.call(value) === "number";
  } catch {
    return false;
  }
}

export function isSet<T>(guard: Guard<T>): Guard<Set<T>> {
  return (value: unknown): value is Set<T> => {
    if (!isSetObject(value)) {
      return false;
    }

    for (const item of setValues.call(value)) {
      if (!guard(item)) {
        return false;
      }
    }

    return true;
  };
}
