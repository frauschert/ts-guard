import type { Primitive } from "../../types";
import type { Guard } from "../types";

export function isLiteral<T extends Primitive>(value: T): Guard<T> {
  return (x: unknown): x is T => x === value;
}
