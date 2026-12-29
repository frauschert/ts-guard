import type { Guard } from "../types";

const objectToString = Object.prototype.toString;
const nativeIsError = (Error as { isError?: (value: unknown) => boolean }).isError;

const errorGuard: Guard<Error> = (value: unknown): value is Error => {
  if (typeof nativeIsError === "function") {
    return nativeIsError(value);
  }

  if (value instanceof Error) {
    return true;
  }

  return (
    typeof value === "object" &&
    value !== null &&
    objectToString.call(value) === "[object Error]" &&
    typeof (value as { name?: unknown }).name === "string" &&
    typeof (value as { message?: unknown }).message === "string"
  );
};

export function isError(): Guard<Error> {
  return errorGuard;
}
