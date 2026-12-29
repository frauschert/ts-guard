import type { Primitive } from "../../types";
import type { Guard } from "../types";

export function isOneOf<U extends Primitive, T extends readonly [U, ...U[]]>(values: T): Guard<T[number]> {
  const validValues = new Set<unknown>(values);
  return (x: unknown): x is T[number] => validValues.has(x);
}
