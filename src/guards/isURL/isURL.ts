import type { Guard } from "../types";

export interface URLConstraints {
  protocols?: readonly string[];
}

export function normalizeProtocols(protocols: readonly string[]): Set<string> {
  return new Set(
    protocols.map((protocol) => {
      const lower = protocol.toLowerCase();
      return lower.endsWith(":") ? lower : `${lower}:`;
    }),
  );
}

const objectToString = Object.prototype.toString;

function isURLObject(value: unknown): value is URL {
  if (value instanceof URL) {
    return true;
  }

  if (typeof value !== "object" || value === null || objectToString.call(value) !== "[object URL]") {
    return false;
  }

  const candidate = value as {
    href?: unknown;
    protocol?: unknown;
    origin?: unknown;
    searchParams?: unknown;
  };

  return (
    typeof candidate.href === "string" &&
    typeof candidate.protocol === "string" &&
    typeof candidate.origin === "string" &&
    typeof candidate.searchParams === "object" &&
    candidate.searchParams !== null
  );
}

const urlGuard: Guard<URL> = (value: unknown): value is URL => isURLObject(value);

export function isURL(constraints?: URLConstraints): Guard<URL> {
  if (!constraints?.protocols) {
    return urlGuard;
  }

  const allowedProtocols = normalizeProtocols(constraints.protocols);
  return (value: unknown): value is URL => isURLObject(value) && allowedProtocols.has(value.protocol.toLowerCase());
}
