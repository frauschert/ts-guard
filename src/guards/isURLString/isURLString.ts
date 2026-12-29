import type { Guard } from "../types";
import { type URLConstraints, normalizeProtocols } from "../isURL/isURL";

function parseURLString(value: unknown): URL | undefined {
  if (typeof value !== "string" || value.length === 0) {
    return undefined;
  }

  try {
    return new URL(value);
  } catch {
    return undefined;
  }
}

const urlStringGuard: Guard<string> = (value: unknown): value is string => parseURLString(value) !== undefined;

export function isURLString(constraints?: URLConstraints): Guard<string> {
  if (!constraints?.protocols) {
    return urlStringGuard;
  }

  const allowedProtocols = normalizeProtocols(constraints.protocols);
  return (value: unknown): value is string => {
    const parsed = parseURLString(value);
    return parsed !== undefined && allowedProtocols.has(parsed.protocol.toLowerCase());
  };
}
