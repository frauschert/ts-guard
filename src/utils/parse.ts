import { type ValidationIssue, isExplainGuard } from "../debug/isExplainGuard";
import type { Guard } from "../guards/types";

const checkExplainGuard = isExplainGuard();

export type ErrorMessage = string | ((value: unknown) => string);

export type SafeParseSuccess<T> = { ok: true; value: T };
export type SafeParseFailure<E extends Error = TypeError> = { ok: false; error: E };
export type SafeParseResult<T, E extends Error = TypeError> = SafeParseSuccess<T> | SafeParseFailure<E>;
export type ParseJSONResult<T> = SafeParseResult<T, SyntaxError | TypeError>;
export type GuardAssertion<T> = (value: unknown, message?: ErrorMessage) => asserts value is T;

type NoInferCompat<T> = [T][T extends unknown ? 0 : never];

function formatIssuePath(path: readonly (string | number)[]): string {
  let result = "";
  for (const segment of path) {
    if (typeof segment === "number") {
      result += `[${segment}]`;
    } else {
      result += result.length === 0 ? segment : `.${segment}`;
    }
  }
  return result;
}

function formatValidationIssues(issues: readonly ValidationIssue[]): string {
  return issues
    .map((issue) => {
      const path = formatIssuePath(issue.path);
      return path ? `${path}: ${issue.message}` : issue.message;
    })
    .join("\n");
}

export function formatGuardError(
  guard: Guard<unknown>,
  value: unknown,
  message: ErrorMessage | undefined,
  defaultMessage: string,
): TypeError {
  if (message !== undefined) {
    return new TypeError(typeof message === "function" ? message(value) : message);
  }

  if (checkExplainGuard(guard)) {
    const issues = guard.explain(value, []);
    if (issues.length > 0) {
      return new TypeError(formatValidationIssues(issues));
    }
  }

  return new TypeError(defaultMessage);
}

/**
 * Validates `value` against `guard` and returns the typed value, or throws a `TypeError`.
 * Automatically formats structured issues when given an `ExplainGuard`.
 */
export function parse<T>(guard: Guard<T>, value: unknown, message?: ErrorMessage): T {
  if (guard(value)) {
    return value;
  }
  throw formatGuardError(guard, value, message, "Value failed type guard validation");
}

/**
 * Validates `value` against `guard` without throwing, returning a discriminated result.
 */
export function safeParse<T>(guard: Guard<T>, value: unknown, message?: ErrorMessage): SafeParseResult<T> {
  if (guard(value)) {
    return { ok: true, value };
  }
  return {
    ok: false,
    error: formatGuardError(guard, value, message, "Value failed type guard validation"),
  };
}

/**
 * Safely parses a JSON string and validates the parsed value against `guard`.
 */
export function parseJSON<T>(guard: Guard<T>, raw: string, message?: ErrorMessage): ParseJSONResult<T> {
  if (typeof raw !== "string") {
    return { ok: false, error: new TypeError("Expected a JSON string") };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return { ok: false, error: err instanceof SyntaxError ? err : new SyntaxError(String(err)) };
  }

  if (guard(parsed)) {
    return { ok: true, value: parsed };
  }

  return {
    ok: false,
    error: formatGuardError(guard, parsed, message, "Parsed JSON failed type guard validation"),
  };
}

/**
 * Returns a function that validates `value` against `guard` and falls back to `fallback` if invalid.
 */
export function withDefault<T>(guard: Guard<T>, fallback: NoInferCompat<T>): (value: unknown) => T {
  return (value: unknown): T => (guard(value) ? value : fallback);
}

/**
 * Creates a reusable assertion function that narrows `value` to `T` or throws a `TypeError`.
 * Annotate the returned variable explicitly with `GuardAssertion<T>` for TypeScript control-flow narrowing (TS2775).
 */
export function createAssert<T>(guard: Guard<T>, defaultMessage?: ErrorMessage): GuardAssertion<T> {
  return (value: unknown, message?: ErrorMessage): asserts value is T => {
    if (!guard(value)) {
      throw formatGuardError(guard, value, message ?? defaultMessage, "Value failed type guard assertion");
    }
  };
}
