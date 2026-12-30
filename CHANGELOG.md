# @frauschert/ts-guard

## 3.1.0

### Minor Changes

- 888a73b: Add ergonomic parsing and assertion helpers (`parse`, `safeParse`, `parseJSON`, `withDefault`, `createAssert`) and associated types (`ErrorMessage`, `GuardAssertion`, `ParseJSONResult`, `SafeParseFailure`, `SafeParseResult`, `SafeParseSuccess`) to `@frauschert/ts-guard` and `@frauschert/ts-guard/compound`. Also enhance `assertGuard` to accept function error messages and automatically format structured `ExplainGuard` issues without bundling `@frauschert/ts-guard/debug`.
- f6a27e3: Add real-world guards, constraints, and the `@frauschert/ts-guard/web` entry point:

  - Add `DateConstraints` (`{ min?, max? }`) to `isDate` (fails closed on invalid bounds).
  - Add 2-argument `isRecord(keyGuard, valueGuard)` overload and `RecordType` helper (infers `Partial<Record<K, V>>` for finite key unions).
  - Add `isNonEmptyArray` (`NonEmptyArray<T>`), `isIterable`, `isAsyncIterable`.
  - Add linear-time format/network guards: `isISODate`, `isISODateTime` (`ISODateTimeConstraints`), `isIP` / `isIPv4` / `isIPv6` (`IPConstraints`), `isSemVer`, `isBase64` (`Base64Constraints`).
  - Add `@frauschert/ts-guard/web` exporting `isAbortSignal`, `isArrayBuffer`, `isBlob`, `isFile`, `isFormData`, `isHeaders`, `isReadableStream`, `isRequest`, `isResponse`, and core types.

- 7681c8e: Add zero-dependency Standard Schema v1 adapter entry point (`@frauschert/ts-guard/standard`) exporting `toStandardSchema`, `isStandardSchema`, and Standard Schema v1 TypeScript types. Supports both plain `Guard<T>` (with optional custom error message) and `ExplainGuard<T>` from `@frauschert/ts-guard/debug` for structured path-aware validation issues without bundling debug code at runtime.
- 2f65412: Add composable `ObjectGuard` shapes: `isObject` and `isStrictObject` now return `ObjectGuard<T>` exposing a frozen defensive `.shape` snapshot and `.strict` flag. Updated `isObject`, `isStrictObject`, `isPick`, `isOmit`, and `isPartial` to accept either raw `PropertyGuards` or an `ObjectGuard` (preserving strictness), and added `extendObject`, `mergeObjects`, `isObjectGuard`, and types `ObjectGuard`, `ObjectShapeSource`, `MergeShapes`, and `PartialShape`.
- 888a73b: Export `isExplainGuard` (and `ExplainGuardPredicate`) from `@frauschert/ts-guard/debug` to check whether a value is an `ExplainGuard`, preserving `T` when narrowing a `Guard<T>` to `ExplainGuard<T>`. Reused internally by `parse`, `safeParse`, `parseJSON`, `assertGuard`, `createAssert`, and `toStandardSchema` without coupling core or standard bundles to the debug module.

## 3.0.0

### Major Changes

- f1b993b: Declare minimum supported Node.js version (`"engines": { "node": ">=20" }`).
- 2e34725: Unify all guards as factory functions (`isX()`). The following 12 guards were previously direct predicates and must now be invoked as factories (`isX()(value)` instead of `isX(value)`):

  - `isNull`
  - `isUndefined`
  - `isArray`
  - `isDate`
  - `isDefined` (also tightened return type from `Guard<{}>` to `Guard<NonNullable<unknown>>`)
  - `isEmail`
  - `isError`
  - `isFunction`
  - `isHexColor`
  - `isRegExp`
  - `isURL`
  - `isUUID`

### Minor Changes

- 829e2e4: Add 13 new guards and combinators: `isNullable`, `isNullish`, `isNot`, `isLazy`, `isPlainObject`, `isStrictObject`, `isPartial`, `isPick`, `isOmit`, `isDiscriminatedUnion`, `isJSON`, `isTypedArray`, and `assertGuard` (along with `PropertyGuards`, `InferredObject`, `JsonPrimitive`, `JsonObject`, `JsonArray`, `JsonValue`, and `TypedArray` types).
- 07ec6eb: Add `refine(guard, predicate)` for custom predicates and branded types, and add the optional `@frauschert/ts-guard/debug` subpath with path-aware validation explanations (`explain`, `withLabel`, `formatPath`, `formatIssues`, `describeValue`, `explainObject`, `explainStrictObject`, `explainArrayOf`, `explainTuple`, `explainRecord`, `explainOptional`, `explainNullable`, and `explainUnion`).
- c27d74e: Add dual ESM and CJS build output via `tsup` with conditional `exports`, preserve comments in emitted declarations (`removeComments: false`), and switch `isEventEmitter` and `isStream` to lazy, ESM-safe Node built-in loading with zero top-level side effects.
- 7018930: Export `Guard`, `TypeOf`, `AsyncGuard`, and constraint/helper types from the `./primitive`, `./compound`, and `./node` sub-entrypoints, remove the unused `src/guards/index.ts` barrel, and remove Jest ambient types from the build `tsconfig.json` (moved to `tsconfig.test.json`).
- c4445f8: Improve format validators: harden `isEmail` with linear-time RFC-aligned checks and 254-char/64-char limits, tighten `isUUID` to RFC 4122/9562 version and variant nibbles with optional `UUIDConstraints` (`version`, `allowNil`, `allowMax`), support 4-digit `#RGBA` in `isHexColor`, add `URLConstraints` (`protocols`) to `isURL`, and add the companion `isURLString` guard.
- 40148c4: Rejects arrays and built-ins (Date, Map, Set, RegExp, Error, Promise, URL, Buffer, Uint8Array, etc.) even for empty shape isObject({}) via Object.prototype.toString.call(x) === "[object Object]".

### Patch Changes

- 2e3d5ce: Make `isDate`, `isError`, `isRegExp`, `isMap`, `isSet`, and `isURL` brand-safe across realms, widen `isInstanceOf` to accept `abstract` constructors, and align `isStream` runtime checks with `Readable | Writable`.
- b0f1421: Evaluate Node.js environment dynamically in `isBuffer()` using the shared `nodeEnv` helper and guard against `undefined` `Buffer`.
- f55d33c: Fix `isEnum` reverse-mapping detection for negative and floating-point numeric enums, switch value lookups to `Set`, and widen `EnumLike` to support `as const` objects.
- 23ec7ea: Fix `isString` stateful `/g` and `/y` RegExp `lastIndex` mutation and fix `isArrayOf` sparse-array holes, length check ordering, single-argument `itemGuard` invocation, and `unique` short-circuiting.
- ea32626: Switch `isOneOf()` to an O(1) `Set` lookup and snapshot input values at guard creation.

## 2.0.2

### Patch Changes

- b1faab4: -feat: add memoization utility with LRU cache and tests
  -Updated Intersection<T> in src/guards/isIntersection/isIntersection.ts to accept readonly Guard<unknown>[] and added as const tuple and type-inference tests in src/guards/isIntersection/isIntersection.test.ts

## 2.0.1

### Patch Changes

- b11a4c0: strict isNull check

## 2.0.0

### Major Changes

- 2cbf334: 2.0.0
