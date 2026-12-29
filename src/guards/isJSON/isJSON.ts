import type { Guard } from "../types";
import { isPlainObject } from "../isPlainObject/isPlainObject";

export type JsonPrimitive = string | number | boolean | null;
export type JsonObject = { [key: string]: JsonValue };
export type JsonArray = JsonValue[];
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

const hasOwn = Object.prototype.hasOwnProperty;
const checkPlainObject = isPlainObject();

function isJsonValueInternal(value: unknown, seen: Set<object>): boolean {
  if (value === null || typeof value === "string" || typeof value === "boolean") {
    return true;
  }

  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  if (typeof value !== "object") {
    return false;
  }

  if (seen.has(value)) {
    return false;
  }

  if (Array.isArray(value)) {
    seen.add(value);
    try {
      for (let i = 0; i < value.length; i++) {
        if (!hasOwn.call(value, i) || !isJsonValueInternal(value[i], seen)) {
          return false;
        }
      }
      return true;
    } finally {
      seen.delete(value);
    }
  }

  if (!checkPlainObject(value)) {
    return false;
  }

  seen.add(value);
  try {
    for (const v of Object.values(value)) {
      if (!isJsonValueInternal(v, seen)) {
        return false;
      }
    }
    return true;
  } finally {
    seen.delete(value);
  }
}

const jsonGuard: Guard<JsonValue> = (value: unknown): value is JsonValue => isJsonValueInternal(value, new Set());

export function isJSON(): Guard<JsonValue> {
  return jsonGuard;
}
