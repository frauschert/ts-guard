import type { Guard } from "../types";

export interface Base64Constraints {
  urlSafe?: boolean;
  padding?: boolean;
}

function isBase64DataChar(code: number, urlSafe: boolean): boolean {
  if (
    (code >= 65 && code <= 90) || // A-Z
    (code >= 97 && code <= 122) || // a-z
    (code >= 48 && code <= 57) // 0-9
  ) {
    return true;
  }

  if (urlSafe) {
    return code === 45 || code === 95; // - _
  }

  return code === 43 || code === 47; // + /
}

function checkBase64(value: unknown, urlSafe: boolean, padding: boolean): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const len = value.length;
  if (len === 0) {
    return true;
  }

  if (padding) {
    if (len % 4 !== 0) {
      return false;
    }
  } else if (len % 4 === 1) {
    return false;
  }

  let dataEnd = len;
  if (padding) {
    if (value.charCodeAt(len - 1) === 61) {
      dataEnd -= 1;
      if (value.charCodeAt(len - 2) === 61) {
        dataEnd -= 1;
      }
    }
  }

  if (dataEnd === 0) {
    return false;
  }

  for (let i = 0; i < dataEnd; i++) {
    if (!isBase64DataChar(value.charCodeAt(i), urlSafe)) {
      return false;
    }
  }

  return true;
}

const defaultBase64Guard: Guard<string> = (value: unknown): value is string => checkBase64(value, false, true);

export function isBase64(constraints?: Base64Constraints): Guard<string> {
  if (!constraints) {
    return defaultBase64Guard;
  }

  const urlSafe = constraints.urlSafe ?? false;
  const padding = constraints.padding ?? !urlSafe;

  if (!urlSafe && padding) {
    return defaultBase64Guard;
  }

  return (value: unknown): value is string => checkBase64(value, urlSafe, padding);
}
