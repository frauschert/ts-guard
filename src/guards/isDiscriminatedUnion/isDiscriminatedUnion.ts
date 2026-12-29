import type { Guard, TypeOf } from "../types";
import { isObjectCandidate } from "../isObject/isObject";

const hasOwn = Object.prototype.hasOwnProperty;

export function isDiscriminatedUnion<K extends string, V extends Readonly<Record<string, Guard<Record<K, unknown>>>>>(
  discriminator: K,
  variants: V,
): Guard<TypeOf<V[keyof V]>> {
  const variantMap = new Map<string, Guard<unknown>>();

  for (const [key, guard] of Object.entries(variants)) {
    variantMap.set(key, guard as Guard<unknown>);
  }

  return (value: unknown): value is TypeOf<V[keyof V]> => {
    if (!isObjectCandidate(value) || !hasOwn.call(value, discriminator)) {
      return false;
    }

    const tag = value[discriminator];
    if (typeof tag !== "string" && typeof tag !== "number") {
      return false;
    }

    const variantGuard = variantMap.get(String(tag));
    return variantGuard !== undefined && variantGuard(value);
  };
}
