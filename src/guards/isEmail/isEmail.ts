import type { Guard } from "../types";

const localPartRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const domainLabelRegex = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const allDigitsRegex = /^\d+$/;

const emailGuard: Guard<string> = (value: unknown): value is string => {
  if (typeof value !== "string" || value.length === 0 || value.length > 254) {
    return false;
  }

  const atIndex = value.indexOf("@");
  if (atIndex <= 0 || atIndex !== value.lastIndexOf("@")) {
    return false;
  }

  const localPart = value.slice(0, atIndex);
  const domain = value.slice(atIndex + 1);

  if (
    localPart.length === 0 ||
    localPart.length > 64 ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..") ||
    !localPartRegex.test(localPart)
  ) {
    return false;
  }

  if (
    domain.length === 0 ||
    domain.length > 253 ||
    domain.startsWith(".") ||
    domain.endsWith(".") ||
    domain.includes("..")
  ) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) {
    return false;
  }

  for (const label of labels) {
    if (!domainLabelRegex.test(label)) {
      return false;
    }
  }

  const tld = labels[labels.length - 1];
  return tld.length >= 2 && !allDigitsRegex.test(tld);
};

export function isEmail(): Guard<string> {
  return emailGuard;
}
