import type { Guard } from "../types";
import { isNodeEnv } from "../nodeEnv";

export function isBuffer(): Guard<Buffer> {
  return (value: unknown): value is Buffer => {
    if (!isNodeEnv() || typeof Buffer === "undefined") {
      return false;
    }
    return Buffer.isBuffer(value);
  };
}
