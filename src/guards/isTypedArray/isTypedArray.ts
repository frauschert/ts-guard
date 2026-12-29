import type { Guard } from "../types";

export type TypedArray =
  | Int8Array
  | Uint8Array
  | Uint8ClampedArray
  | Int16Array
  | Uint16Array
  | Int32Array
  | Uint32Array
  | Float32Array
  | Float64Array
  | BigInt64Array
  | BigUint64Array;

const objectToString = Object.prototype.toString;

const typedArrayGuard: Guard<TypedArray> = (value: unknown): value is TypedArray =>
  ArrayBuffer.isView(value) && !(value instanceof DataView) && objectToString.call(value) !== "[object DataView]";

export function isTypedArray(): Guard<TypedArray> {
  return typedArrayGuard;
}
