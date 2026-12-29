import type { Guard } from "../types";

export type AbstractConstructor<T = unknown> = abstract new (...args: any[]) => T;

export function isInstanceOf<T extends AbstractConstructor>(constructor: T): Guard<InstanceType<T>> {
  return (value: unknown): value is InstanceType<T> => {
    return value instanceof constructor;
  };
}
