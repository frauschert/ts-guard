import type { ArrayConstraints } from "../guards/isArrayOf/isArrayOf";
import { type InferredObject, type PropertyGuards, isObjectCandidate } from "../guards/isObject/isObject";
import { isPlainObject } from "../guards/isPlainObject/isPlainObject";
import type { AsyncGuard, Guard, TypeOf } from "../guards/types";

export type { AsyncGuard, Guard, TypeOf };

export interface ValidationIssue {
  path: (string | number)[];
  expected: string;
  received: string;
  message: string;
}

export type ExplainResult<T> = { ok: true; value: T; issues: [] } | { ok: false; issues: ValidationIssue[] };

export interface ExplainGuard<T> extends Guard<T> {
  readonly explain: (value: unknown, path?: readonly (string | number)[]) => ValidationIssue[];
}

const hasOwn = Object.prototype.hasOwnProperty;
const objectToString = Object.prototype.toString;
const checkPlainObject = isPlainObject();

export function describeValue(value: unknown): string {
  if (value === null) {
    return "null";
  }
  if (value === undefined) {
    return "undefined";
  }
  if (Array.isArray(value)) {
    return "array";
  }
  if (typeof value === "number" && Number.isNaN(value)) {
    return "NaN";
  }
  if (typeof value === "object") {
    const tag = objectToString.call(value);
    switch (tag) {
      case "[object Date]":
        return "date";
      case "[object RegExp]":
        return "regexp";
      case "[object Map]":
        return "map";
      case "[object Set]":
        return "set";
      case "[object Error]":
        return "error";
      case "[object URL]":
        return "url";
      case "[object Promise]":
        return "promise";
      default:
        return "object";
    }
  }
  return typeof value;
}

export function formatPath(path: readonly (string | number)[]): string {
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

export function formatIssues(issues: readonly ValidationIssue[]): string {
  return issues
    .map((issue) => {
      const path = formatPath(issue.path);
      return path ? `${path}: ${issue.message}` : issue.message;
    })
    .join("\n");
}

function makeIssue(path: readonly (string | number)[], expected: string, value: unknown): ValidationIssue {
  const received = describeValue(value);
  return {
    path: [...path],
    expected,
    received,
    message: `expected ${expected}, received ${received}`,
  };
}

function isExplainGuard<T>(guard: Guard<T>): guard is ExplainGuard<T> {
  return typeof (guard as Partial<ExplainGuard<T>>).explain === "function";
}

function collectIssues<T>(
  guard: Guard<T>,
  value: unknown,
  path: readonly (string | number)[],
  fallbackExpected: string,
): ValidationIssue[] {
  if (isExplainGuard(guard)) {
    return guard.explain(value, path);
  }
  return guard(value) ? [] : [makeIssue(path, fallbackExpected, value)];
}

function createExplainGuard<T>(
  explainFn: (value: unknown, path?: readonly (string | number)[]) => ValidationIssue[],
): ExplainGuard<T> {
  const guard = ((value: unknown): value is T => explainFn(value, []).length === 0) as ExplainGuard<T>;
  Object.defineProperty(guard, "explain", {
    value: explainFn,
    enumerable: false,
  });
  return guard;
}

export function withLabel<T>(guard: Guard<T>, expected: string): ExplainGuard<T> {
  return createExplainGuard<T>((value, path = []) => (guard(value) ? [] : [makeIssue(path, expected, value)]));
}

export function explain<T>(
  guard: Guard<T> | ExplainGuard<T>,
  value: unknown,
  expected = "valid value",
): ExplainResult<T> {
  const issues = collectIssues(guard, value, [], expected);
  if (issues.length === 0) {
    return { ok: true, value: value as T, issues: [] };
  }
  return { ok: false, issues };
}

function explainObjectInternal<T extends Record<string, unknown>>(
  propertyGuards: PropertyGuards<T>,
  strict: boolean,
): ExplainGuard<InferredObject<T>> {
  const entries = Object.entries(propertyGuards) as [string, Guard<unknown>][];
  const allowedKeys = strict ? new Set(entries.map(([key]) => key)) : undefined;

  return createExplainGuard<InferredObject<T>>((value, path = []) => {
    if (!isObjectCandidate(value)) {
      return [makeIssue(path, "object", value)];
    }

    const issues: ValidationIssue[] = [];

    if (allowedKeys) {
      for (const key of Object.keys(value)) {
        if (!allowedKeys.has(key)) {
          const received = describeValue(value[key]);
          issues.push({
            path: [...path, key],
            expected: "no unexpected property",
            received,
            message: `unexpected property "${key}"`,
          });
        }
      }
    }

    for (const [key, propGuard] of entries) {
      const propValue = hasOwn.call(value, key) ? value[key] : undefined;
      issues.push(...collectIssues(propGuard, propValue, [...path, key], "valid value"));
    }

    return issues;
  });
}

export function explainObject<T extends Record<string, unknown>>(
  propertyGuards: PropertyGuards<T>,
): ExplainGuard<InferredObject<T>> {
  return explainObjectInternal(propertyGuards, false);
}

export function explainStrictObject<T extends Record<string, unknown>>(
  propertyGuards: PropertyGuards<T>,
): ExplainGuard<InferredObject<T>> {
  return explainObjectInternal(propertyGuards, true);
}

export function explainArrayOf<A>(itemGuard: Guard<A>, constraints?: ArrayConstraints): ExplainGuard<A[]> {
  return createExplainGuard<A[]>((value, path = []) => {
    if (!Array.isArray(value)) {
      return [makeIssue(path, "array", value)];
    }

    const issues: ValidationIssue[] = [];

    if (constraints?.minLength !== undefined && value.length < constraints.minLength) {
      issues.push({
        path: [...path],
        expected: `array of length >= ${constraints.minLength}`,
        received: `array of length ${value.length}`,
        message: `expected array of length >= ${constraints.minLength}, received ${value.length}`,
      });
    }

    if (constraints?.maxLength !== undefined && value.length > constraints.maxLength) {
      issues.push({
        path: [...path],
        expected: `array of length <= ${constraints.maxLength}`,
        received: `array of length ${value.length}`,
        message: `expected array of length <= ${constraints.maxLength}, received ${value.length}`,
      });
    }

    const seen = constraints?.unique ? new Set<unknown>() : undefined;

    for (let i = 0; i < value.length; i++) {
      if (!hasOwn.call(value, i)) {
        issues.push({
          path: [...path, i],
          expected: "defined array element",
          received: "sparse hole",
          message: "expected defined array element, received sparse hole",
        });
        continue;
      }

      const item = value[i];
      issues.push(...collectIssues(itemGuard, item, [...path, i], "valid value"));

      if (seen) {
        if (seen.has(item)) {
          issues.push({
            path: [...path, i],
            expected: "unique array element",
            received: describeValue(item),
            message: "expected unique array element, received duplicate",
          });
        } else {
          seen.add(item);
        }
      }
    }

    return issues;
  });
}

export function explainTuple<T extends readonly [Guard<unknown>, ...Guard<unknown>[]]>(
  guards: T,
): ExplainGuard<{ [K in keyof T]: TypeOf<T[K]> }> {
  return createExplainGuard<{ [K in keyof T]: TypeOf<T[K]> }>((value, path = []) => {
    if (!Array.isArray(value)) {
      return [makeIssue(path, `tuple of length ${guards.length}`, value)];
    }

    if (value.length !== guards.length) {
      return [
        {
          path: [...path],
          expected: `tuple of length ${guards.length}`,
          received: `array of length ${value.length}`,
          message: `expected tuple of length ${guards.length}, received ${value.length}`,
        },
      ];
    }

    const issues: ValidationIssue[] = [];
    for (let i = 0; i < guards.length; i++) {
      issues.push(...collectIssues(guards[i], value[i], [...path, i], "valid value"));
    }
    return issues;
  });
}

export function explainRecord<T>(valueGuard: Guard<T>): ExplainGuard<Record<string, T>> {
  return createExplainGuard<Record<string, T>>((value, path = []) => {
    if (!checkPlainObject(value)) {
      return [makeIssue(path, "plain object", value)];
    }

    const issues: ValidationIssue[] = [];
    for (const [key, entryValue] of Object.entries(value)) {
      issues.push(...collectIssues(valueGuard, entryValue, [...path, key], "valid value"));
    }
    return issues;
  });
}

export function explainOptional<T>(guard: Guard<T>): ExplainGuard<T | undefined> {
  return createExplainGuard<T | undefined>((value, path = []) => {
    if (value === undefined) {
      return [];
    }
    return collectIssues(guard, value, path, "valid value");
  });
}

export function explainNullable<T>(guard: Guard<T>): ExplainGuard<T | null> {
  return createExplainGuard<T | null>((value, path = []) => {
    if (value === null) {
      return [];
    }
    return collectIssues(guard, value, path, "valid value");
  });
}

export function explainUnion<T extends readonly [Guard<unknown>, ...Guard<unknown>[]]>(
  guards: T,
): ExplainGuard<TypeOf<T[number]>> {
  return createExplainGuard<TypeOf<T[number]>>((value, path = []) => {
    for (const guard of guards) {
      if (collectIssues(guard, value, path, "valid value").length === 0) {
        return [];
      }
    }
    return [makeIssue(path, "value matching union", value)];
  });
}
