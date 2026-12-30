import { type ValidationIssue, isExplainGuard } from "../debug/isExplainGuard";
import type { AsyncGuard, Guard, TypeOf } from "../guards/types";

const checkExplainGuard = isExplainGuard();

export type { AsyncGuard, Guard, TypeOf };

/** The Standard Schema interface (v1). */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  /** The Standard Schema properties. */
  readonly "~standard": StandardSchemaV1.Props<Input, Output>;
}

/** The Standard Schema v1 namespace. */
export declare namespace StandardSchemaV1 {
  /** The Standard Schema properties interface. */
  export interface Props<Input = unknown, Output = Input> {
    /** The version number of the standard. */
    readonly version: 1;
    /** The vendor name of the schema library. */
    readonly vendor: string;
    /** Validates unknown input values. */
    readonly validate: (
      value: unknown,
      options?: StandardSchemaV1.Options | undefined,
    ) => Result<Output> | Promise<Result<Output>>;
    /** Inferred types associated with the schema. */
    readonly types?: Types<Input, Output> | undefined;
  }

  /** The result interface of the validate function. */
  export type Result<Output> = SuccessResult<Output> | FailureResult;

  /** The result interface if validation succeeds. */
  export interface SuccessResult<Output> {
    /** The typed output value. */
    readonly value: Output;
    /** A falsy value for `issues` indicates success. */
    readonly issues?: undefined;
  }

  /** Options for the validate function. */
  export interface Options {
    /** Explicit support for additional vendor-specific parameters, if needed. */
    readonly libraryOptions?: Record<string, unknown> | undefined;
  }

  /** The result interface if validation fails. */
  export interface FailureResult {
    /** The issues of failed validation. */
    readonly issues: ReadonlyArray<Issue>;
  }

  /** The issue interface of the failure output. */
  export interface Issue {
    /** The error message of the issue. */
    readonly message: string;
    /** The path of the issue, if any. */
    readonly path?: ReadonlyArray<PropertyKey | PathSegment> | undefined;
  }

  /** The path segment interface of the issue. */
  export interface PathSegment {
    /** The key representing a path segment. */
    readonly key: PropertyKey;
  }

  /** The Standard Schema types interface. */
  export interface Types<Input = unknown, Output = Input> {
    /** The input type of the schema. */
    readonly input: Input;
    /** The output type of the schema. */
    readonly output: Output;
  }

  /** Infers the input type of a Standard Schema. */
  export type InferInput<Schema extends StandardSchemaV1> = NonNullable<Schema["~standard"]["types"]>["input"];

  /** Infers the output type of a Standard Schema. */
  export type InferOutput<Schema extends StandardSchemaV1> = NonNullable<Schema["~standard"]["types"]>["output"];
}

export interface StandardSchemaOptions {
  /** Custom error message (or factory) used when a plain guard fails validation. */
  message?: string | ((value: unknown) => string);
}

export interface StandardGuardProps<T> extends StandardSchemaV1.Props<T, T> {
  readonly version: 1;
  readonly vendor: "@frauschert/ts-guard";
  readonly validate: (value: unknown, options?: StandardSchemaV1.Options | undefined) => StandardSchemaV1.Result<T>;
  readonly types?: StandardSchemaV1.Types<T, T> | undefined;
}

export interface StandardGuard<T> extends Guard<T>, StandardSchemaV1<T, T> {
  readonly "~standard": StandardGuardProps<T>;
}

const VENDOR = "@frauschert/ts-guard" as const;

/**
 * Wraps a `Guard<T>` (or an `ExplainGuard<T>` from `@frauschert/ts-guard/debug`)
 * into a callable `StandardGuard<T>` conforming to Standard Schema v1.
 */
export function toStandardSchema<T>(guard: Guard<T>, options?: StandardSchemaOptions): StandardGuard<T> {
  const explainGuard = checkExplainGuard(guard) ? guard : undefined;

  const customMessage = options?.message;
  const resolveMessage = (value: unknown): string => {
    if (typeof customMessage === "function") {
      return customMessage(value);
    }
    return customMessage ?? "Invalid value";
  };

  const validate = (value: unknown): StandardSchemaV1.Result<T> => {
    if (explainGuard) {
      const rawIssues: ValidationIssue[] = explainGuard.explain(value, []);
      if (rawIssues.length === 0) {
        return { value: value as T };
      }

      const issues: StandardSchemaV1.Issue[] = rawIssues.map((issue) =>
        issue.path.length > 0 ? { message: issue.message, path: [...issue.path] } : { message: issue.message },
      );
      return { issues };
    }

    if (guard(value)) {
      return { value };
    }

    return { issues: [{ message: resolveMessage(value) }] };
  };

  const standardProps: StandardGuardProps<T> = Object.freeze({
    version: 1 as const,
    vendor: VENDOR,
    validate,
  });

  const wrapper = ((value: unknown): value is T => guard(value)) as StandardGuard<T>;
  Object.defineProperty(wrapper, "~standard", {
    value: standardProps,
    enumerable: true,
    writable: false,
    configurable: false,
  });

  return wrapper;
}

const standardSchemaGuard: Guard<StandardSchemaV1> = (value: unknown): value is StandardSchemaV1 => {
  if ((typeof value !== "object" && typeof value !== "function") || value === null) {
    return false;
  }

  if (!("~standard" in value)) {
    return false;
  }

  const standard = (value as { "~standard": unknown })["~standard"];
  if (typeof standard !== "object" || standard === null) {
    return false;
  }

  const candidate = standard as Partial<StandardSchemaV1.Props>;
  return candidate.version === 1 && typeof candidate.vendor === "string" && typeof candidate.validate === "function";
};

/**
 * Returns a guard checking whether a value conforms to the Standard Schema v1 contract.
 */
export function isStandardSchema(): Guard<StandardSchemaV1> {
  return standardSchemaGuard;
}
