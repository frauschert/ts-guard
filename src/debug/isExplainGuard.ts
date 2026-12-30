import type { Guard } from "../guards/types";

export interface ValidationIssue {
  path: (string | number)[];
  expected: string;
  received: string;
  message: string;
}

export interface ExplainGuard<T> extends Guard<T> {
  readonly explain: (value: unknown, path?: readonly (string | number)[]) => ValidationIssue[];
}

export type ExplainGuardPredicate = {
  <T>(value: Guard<T>): value is ExplainGuard<T>;
  (value: unknown): value is ExplainGuard<unknown>;
};

const explainGuardCheck = ((value: unknown): value is ExplainGuard<unknown> =>
  typeof value === "function" &&
  typeof (value as Partial<ExplainGuard<unknown>>).explain === "function") as ExplainGuardPredicate;

/**
 * Returns a type guard checking whether a value is an `ExplainGuard`.
 * Preserves `T` when narrowing a `Guard<T>` to `ExplainGuard<T>`.
 */
export function isExplainGuard(): ExplainGuardPredicate {
  return explainGuardCheck;
}
