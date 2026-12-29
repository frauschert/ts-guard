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

const urlGuard: Guard<URL> = (value: unknown): value is URL => value instanceof URL;

export function isURL(constraints?: URLConstraints): Guard<URL> {
  if (!constraints?.protocols) {
    return urlGuard;
  }

  const allowedProtocols = normalizeProtocols(constraints.protocols);
  return (value: unknown): value is URL => value instanceof URL && allowedProtocols.has(value.protocol.toLowerCase());
}
