# ts-guard

`ts-guard` is a lightweight TypeScript library providing composable runtime type guards with full type inference. It is inspired by Zod but focuses strictly on type guards with zero runtime dependencies.

## Installation

```bash
npm install @frauschert/ts-guard
```

## Features

- Pure TypeScript with zero runtime dependencies
- First-class type inference via `TypeOf<T>`
- Uniform factory API — every guard is created via `isX()`
- Dual **ESM** and **CJS** builds with TypeScript declarations (`.d.mts` & `.d.ts`) and tree-shaking (`sideEffects: false`)
- Cross-realm brand checks for built-in types (`Date`, `RegExp`, `Map`, `Set`, `Error`, `URL`)
- Safe, lazy Node.js built-in loading with no top-level side effects

## Basic Usage

```typescript
import { isObject, isOptional, isString, isNumber, type TypeOf } from "@frauschert/ts-guard";

const isPerson = isObject({
  name: isString({ minLength: 1 }),
  age: isNumber({ integer: true, positive: true }),
  email: isOptional(isString()),
});

type Person = TypeOf<typeof isPerson>;
// {
//   name: string;
//   age: number;
//   email?: string | undefined;
// }

const value: unknown = { name: "Ada", age: 30 };

if (isPerson(value)) {
  console.log(value.name); // string
  console.log(value.email); // string | undefined
}
```

## Entry Points (ESM & CJS)

All entry points export both ESM and CJS builds plus the core types `Guard`, `AsyncGuard`, and `TypeOf`:

| Entry Point | Exports |
| --- | --- |
| `@frauschert/ts-guard` | All primitive & compound guards, parsing/assertion helpers (`parse`, `safeParse`, `parseJSON`, `withDefault`, `createAssert`), `memoize`, `MemoizeOptions`, and core/constraint types |
| `@frauschert/ts-guard/primitive` | Primitive guards, `StringConstraints`, `NumberConstraints`, `BigIntConstraints`, and core types |
| `@frauschert/ts-guard/compound` | Compound/collection/format/promise guards, parsing/assertion helpers, `ArrayConstraints`, `AbstractConstructor`, `URLConstraints`, `UUIDConstraints`, `UUIDVersion`, `EnumLike`, `Primitive`, and core types |
| `@frauschert/ts-guard/node` | Node.js guards (`isBuffer`, `isEventEmitter`, `isStream`) and core types |
| `@frauschert/ts-guard/web` | Web / WinterCG guards (`isAbortSignal`, `isArrayBuffer`, `isBlob`, `isFile`, `isFormData`, `isHeaders`, `isReadableStream`, `isRequest`, `isResponse`) and core types |
| `@frauschert/ts-guard/debug` | Optional path-aware explain mode (`explain`, `withLabel`, `isExplainGuard`, `formatIssues`, `explain*` combinators) |
| `@frauschert/ts-guard/standard` | Zero-dependency [Standard Schema v1](https://standardschema.dev/) adapter (`toStandardSchema`, `isStandardSchema`, and spec types) |

```typescript
import { isString, isNumber } from "@frauschert/ts-guard/primitive";
import { isObject, isArrayOf } from "@frauschert/ts-guard/compound";
import { isBuffer, isEventEmitter, isStream } from "@frauschert/ts-guard/node";
```

## Available Guards

Every guard is a **factory function** that returns a `Guard<T>` (`(x: unknown) => x is T`), except `isPromiseOf`, which returns an `AsyncGuard` (`(x: unknown) => Promise<boolean>`).

### Primitive (`@frauschert/ts-guard/primitive`)

| Guard | Type | Options |
| --- | --- | --- |
| `isString(constraints?)` | `Guard<string>` | `{ minLength?, maxLength?, pattern?, trim? }` (clones/resets `/g` & `/y` regexes) |
| `isNumber(constraints?)` | `Guard<number>` | `{ min?, max?, integer?, positive?, negative?, finite? }` |
| `isBoolean()` | `Guard<boolean>` | — |
| `isBigInt(constraints?)` | `Guard<bigint>` | `{ min?, max?, positive?, negative? }` |
| `isSymbol()` | `Guard<symbol>` | — |
| `isNull()` | `Guard<null>` | Strict `x === null` |
| `isUndefined()` | `Guard<undefined>` | Strict `x === undefined` |

### Collections & Shapes (`@frauschert/ts-guard/compound`)

| Guard | Type | Notes |
| --- | --- | --- |
| `isArray()` | `Guard<unknown[]>` | Uses `Array.isArray` |
| `isArrayOf(itemGuard, constraints?)` | `Guard<A[]>` | `{ minLength?, maxLength?, unique? }`; rejects sparse holes |
| `isNonEmptyArray(itemGuard, constraints?)` | `Guard<[A, ...A[]]>` | Like `isArrayOf`, always requires length >= 1 |
| `isTuple(guards)` | `Guard<{ [K in keyof T]: TypeOf<T[K]> }>` | Fixed-length positional validation |
| `isObject(source)` | `ObjectGuard<T>` | Own props only, rejects arrays/built-ins, exposes frozen `.shape` & `.strict` |
| `isStrictObject(source)` | `ObjectGuard<T>` | Like `isObject`, rejects unknown own keys (`.strict === true`) |
| `isObjectGuard()` | `Guard<ObjectGuard<...>>` | Runtime check for guards created with `isObject` / `isStrictObject` |
| `isPartial(source)` | `ObjectGuard<PartialShape<T>>` | Makes all properties optional; preserves `.strict` |
| `isPick(source, keys)` | `ObjectGuard<Pick<T, K>>` | Validates only picked keys; preserves `.strict` |
| `isOmit(source, keys)` | `ObjectGuard<Omit<T, K>>` | Validates all keys except omitted; preserves `.strict` |
| `extendObject(base, ext)` | `ObjectGuard<MergeShapes<A, B>>` | Extends shape with right-biased key override; preserves `.strict` |
| `mergeObjects(a, b)` | `ObjectGuard<MergeShapes<A, B>>` | Merges two shapes/guards (right-biased; strict if either is strict) |
| `isPlainObject()` | `Guard<Record<string, unknown>>` | Accepts `{}`, `Object.create(null)`, and cross-realm plain objects |
| `isRecord(valueGuard)` / `isRecord(keyGuard, valueGuard)` | `Guard<Record<string, T>>` / `Guard<RecordType<K, V>>` | Plain objects only; optional key guard (`Partial<Record<K, V>>` for finite unions) |
| `isIterable()` | `Guard<Iterable<unknown>>` | Checks `[Symbol.iterator]` method |
| `isAsyncIterable()` | `Guard<AsyncIterable<unknown>>` | Checks `[Symbol.asyncIterator]` method |
| `isMap(keyGuard, valueGuard)` | `Guard<Map<K, V>>` | Cross-realm brand-checked |
| `isSet(guard)` | `Guard<Set<T>>` | Cross-realm brand-checked |
| `isTypedArray()` | `Guard<TypedArray>` | Matches all 11 standard ES2020 TypedArrays; rejects `DataView` |

### Composition & Literals (`@frauschert/ts-guard/compound`)

| Guard | Type | Notes |
| --- | --- | --- |
| `isUnion(guards)` | `Guard<TypeOf<T[number]>>` | Accepts mutable or `readonly` (`as const`) tuples |
| `isDiscriminatedUnion(key, variants)` | `Guard<TypeOf<V[keyof V]>>` | O(1) `Map` dispatch on string/number discriminator (prototype-safe) |
| `isIntersection(guards)` | `Guard<Intersection<T>>` | Accepts mutable or `readonly` (`as const`) tuples |
| `isOptional(guard)` | `Guard<T \| undefined>` | Allows `undefined` or values matching `guard` |
| `isNullable(guard)` | `Guard<T \| null>` | Allows `null` or values matching `guard` |
| `isNullish(guard)` | `Guard<T \| null \| undefined>` | Allows `null`, `undefined`, or values matching `guard` |
| `isNot(guard)` | `<U>(x: U) => x is Exclude<U, T>` | Negates a guard and narrows unions / `.filter()` |
| `isLazy(getGuard)` | `Guard<T>` | Lazily resolves and caches a guard for recursive types |
| `assertGuard(guard, value, message?)` | `asserts value is T` | Throws `TypeError` on failure (formats `ExplainGuard` issues automatically) |
| `createAssert(guard, defaultMessage?)` | `GuardAssertion<T>` | Returns a reusable assertion function; annotate explicitly for narrowing |
| `parse(guard, value, message?)` | `T` | Returns `value` if valid or throws `TypeError` |
| `safeParse(guard, value, message?)` | `SafeParseResult<T>` | Returns `{ ok: true, value }` or `{ ok: false, error: TypeError }` |
| `parseJSON(guard, raw, message?)` | `ParseJSONResult<T>` | Parses JSON safely (`SyntaxError`) and validates (`TypeError`) |
| `withDefault(guard, fallback)` | `(value: unknown) => T` | Returns `value` if valid, otherwise `fallback` |
| `refine(guard, predicate)` | `Guard<U>` / `Guard<T>` | Refines a guard with a custom boolean or branded type predicate |
| `isLiteral(value)` | `Guard<T>` | Strict equality for primitives (`string`, `number`, `boolean`, `bigint`) |
| `isOneOf(values)` | `Guard<T[number]>` | Matches any primitive in a non-empty tuple |
| `isEnum(enumObj)` | `Guard<T[keyof T]>` | Supports TS enums (including negative/float numeric) and `as const` objects |

```typescript
import { isUnion, isIntersection, isEnum, isOptional, isOneOf, isObject } from "@frauschert/ts-guard/compound";
import { isString, isNumber } from "@frauschert/ts-guard/primitive";

const isStringOrNumber = isUnion([isString(), isNumber()] as const);

const isPerson = isObject({ name: isString() });
const hasAge = isObject({ age: isNumber() });
const isPersonWithAge = isIntersection([isPerson, hasAge] as const);

const Status = { Active: "ACTIVE", Inactive: "INACTIVE" } as const;
const isStatus = isEnum(Status);

const isOptionalString = isOptional(isString());
const isRole = isOneOf(["admin", "user", "guest"] as const);
```

### Built-ins & Instances (`@frauschert/ts-guard/compound`)

| Guard | Type | Notes |
| --- | --- | --- |
| `isDate(constraints?)` | `Guard<Date>` | `{ min?, max? }` inclusive bounds; rejects invalid dates (`NaN` time); cross-realm safe |
| `isRegExp()` | `Guard<RegExp>` | Rejects `RegExp.prototype`; cross-realm safe |
| `isError()` | `Guard<Error>` | Uses `Error.isError` when available; cross-realm safe |
| `isURL(constraints?)` | `Guard<URL>` | `{ protocols? }` (e.g. `["https"]` or `["https:"]`); cross-realm safe |
| `isFunction()` | `Guard<Function>` | Matches functions and constructors |
| `isDefined()` | `Guard<NonNullable<unknown>>` | Rejects `null` and `undefined` |
| `isInstanceOf(ctor)` | `Guard<InstanceType<T>>` | Supports concrete and `abstract` constructors |

### Format Validators (`@frauschert/ts-guard/compound`)

| Guard | Type | Notes |
| --- | --- | --- |
| `isEmail()` | `Guard<string>` | Linear-time RFC 5321/5322-aligned checks; 254-char total / 64-char local limits |
| `isUUID(constraints?)` | `Guard<string>` | RFC 4122/9562 (versions `1`–`8`, variant `[89ab]`); `{ version?, allowNil?, allowMax? }` |
| `isHexColor()` | `Guard<string>` | Supports `#RGB`, `#RGBA`, `#RRGGBB`, and `#RRGGBBAA` |
| `isURLString(constraints?)` | `Guard<string>` | Validates parseable URL strings; `{ protocols? }` |
| `isISODate()` | `Guard<string>` | Strict `YYYY-MM-DD` with real calendar & leap-year checks |
| `isISODateTime(constraints?)` | `Guard<string>` | ISO 8601 date-time; `{ requireTimezone?, allowOffset? }` (default both `true`) |
| `isIP(constraints?)` / `isIPv4()` / `isIPv6()` | `Guard<string>` | Linear-time IPv4 & RFC 4291/5952 IPv6 (incl. embedded IPv4); `{ version?: 4 \| 6 }` |
| `isSemVer()` | `Guard<string>` | Strict SemVer 2.0.0 validation (no leading `v`) |
| `isBase64(constraints?)` | `Guard<string>` | Linear-time Base64; `{ urlSafe?, padding? }` |
| `isJSON()` | `Guard<JsonValue>` | Validates finite JSON values; allows DAGs, rejects cycles & sparse arrays |

### Promises (`@frauschert/ts-guard/compound`)

`isPromise()` is **strictly synchronous** so it composes cleanly with `isObject`, `isUnion`, etc. Use `isPromiseOf()` when you want to await and validate the resolved value.

```typescript
import { isPromise, isPromiseOf, isNumber } from "@frauschert/ts-guard";

// Synchronous check (returns boolean)
const guard = isPromise();
if (guard(value)) {
  // value is Promise<unknown>
}

// Asynchronous resolved-value check (returns Promise<boolean>)
const isNumberPromise = isPromiseOf(isNumber());
const ok = await isNumberPromise(Promise.resolve(42)); // true
const bad = await isNumberPromise(Promise.reject(new Error("fail"))); // false
```

### Node.js (`@frauschert/ts-guard/node`)

| Guard | Type | Notes |
| --- | --- | --- |
| `isBuffer()` | `Guard<Buffer>` | Evaluates Node.js environment dynamically; returns `false` outside Node |
| `isEventEmitter()` | `Guard<NodeJS.EventEmitter>` | Lazy Node `events` lookup; returns `false` outside Node |
| `isStream()` | `Guard<NodeJS.ReadableStream \| NodeJS.WritableStream>` | Matches `Readable`/`Writable`/`Duplex`/`Transform`/`PassThrough`; rejects bare `Stream` |

### Web / WinterCG (`@frauschert/ts-guard/web`)

Dynamic global lookups (safe when a global is absent) plus cross-realm brand checking for `ArrayBuffer`:

| Guard | Type | Notes |
| --- | --- | --- |
| `isAbortSignal()` | `Guard<AbortSignal>` | Safe if global is absent |
| `isArrayBuffer()` | `Guard<ArrayBuffer>` | Cross-realm brand-checked; rejects `SharedArrayBuffer` & views |
| `isBlob()` | `Guard<Blob>` | Matches `Blob` (and `File`) |
| `isFile()` | `Guard<File>` | Matches `File`; rejects plain `Blob` |
| `isFormData()` | `Guard<FormData>` | Safe if global is absent |
| `isHeaders()` | `Guard<Headers>` | Safe if global is absent |
| `isReadableStream()` | `Guard<ReadableStream<unknown>>` | Safe if global is absent |
| `isRequest()` | `Guard<Request>` | Safe if global is absent |
| `isResponse()` | `Guard<Response>` | Safe if global is absent |

## Memoization

`memoize(guard, options?)` caches predicate results using a `WeakMap` for objects/functions (GC-friendly, zero stringification collisions) and a bounded true-LRU `Map` for primitives (default `maxSize: 1000`). Setting `maxSize <= 0` disables caching.

```typescript
import { memoize, isObject, isString, isNumber } from "@frauschert/ts-guard";

const isUser = memoize(
  isObject({
    id: isNumber(),
    name: isString(),
  }),
  { maxSize: 500 },
);

// Optional custom key function (also backed by a bounded LRU Map)
const isKeyedUser = memoize(isUser, {
  maxSize: 200,
  keyFn: (value) => JSON.stringify(value),
});
```

## Type Inference

```typescript
import type { Guard, AsyncGuard, TypeOf } from "@frauschert/ts-guard";
import { isObject, isOptional, isString, isNumber } from "@frauschert/ts-guard";

const isUser = isObject({
  name: isString(),
  age: isNumber({ positive: true }),
  nickname: isOptional(isString()),
});

type User = TypeOf<typeof isUser>;
// {
//   name: string;
//   age: number;
//   nickname?: string | undefined;
// }
```

## Debug / Explain Mode

Import from `@frauschert/ts-guard/debug` to get structured, path-aware validation errors with zero overhead on the core entry points:

```typescript
import { isNumber, isString } from "@frauschert/ts-guard/primitive";
import { explain, explainObject, formatIssues, withLabel } from "@frauschert/ts-guard/debug";

const isUser = explainObject({
  name: withLabel(isString({ minLength: 1 }), "non-empty string"),
  age: withLabel(isNumber({ integer: true }), "integer"),
});

const result = explain(isUser, { name: "", age: "30" });
if (!result.ok) {
  console.error(formatIssues(result.issues));
  // name: expected non-empty string, received string
  // age: expected integer, received string
}
```

## Standard Schema v1

Import from `@frauschert/ts-guard/standard` to wrap any guard into a callable [Standard Schema v1](https://standardschema.dev/) object compatible with tRPC, Hono, TanStack Form/Router, React Hook Form, and other compliant libraries — with zero runtime dependencies.

You don't need to call `["~standard"]` yourself: frameworks invoke it under the hood, while you can still call the returned schema directly like any normal `Guard<T>`.

```typescript
import { isNumber, isString } from "@frauschert/ts-guard/primitive";
import { explainObject, withLabel } from "@frauschert/ts-guard/debug";
import { isStandardSchema, toStandardSchema } from "@frauschert/ts-guard/standard";

// Plain guard (returns a concise message on failure; custom string or function supported)
const nameSchema = toStandardSchema(isString({ minLength: 1 }), {
  message: "Name is required",
});

// ExplainGuard from /debug (automatically emits structured path + message issues)
const userSchema = toStandardSchema(
  explainObject({
    name: withLabel(isString({ minLength: 1 }), "non-empty string"),
    age: withLabel(isNumber({ integer: true }), "integer"),
  }),
);

// Still works directly as a Guard<T>
if (userSchema(data)) {
  // data is { name: string; age: number }
}

// tRPC
const createUser = publicProcedure.input(userSchema).mutation(({ input }) => {
  return { id: 1, ...input };
});

// Hono (with @hono/standard-validator)
app.post("/users", sValidator("json", userSchema), (c) => {
  const user = c.req.valid("json");
  return c.json(user, 201);
});

// TanStack Form
const form = useForm({
  defaultValues: { name: "", age: 0 },
  validators: {
    onChange: userSchema,
  },
});

// Runtime check for any Standard Schema v1 object
const checkSchema = isStandardSchema();
checkSchema(userSchema); // true
```

## Parsing & Assertion Helpers

Available from `@frauschert/ts-guard` and `@frauschert/ts-guard/compound` (zero runtime coupling to `/debug`; automatically formats structured issues when passed an `ExplainGuard`):

```typescript
import {
  type GuardAssertion,
  createAssert,
  isNumber,
  isObject,
  isString,
  parse,
  parseJSON,
  safeParse,
  withDefault,
} from "@frauschert/ts-guard";

const isUser = isObject({ id: isNumber(), name: isString() });

// Expression-level parsing (throws TypeError on failure)
const user = parse(isUser, unknownInput);

// Non-throwing result
const result = safeParse(isUser, unknownInput);
if (result.ok) {
  console.log(result.value.name);
} else {
  console.error(result.error); // TypeError
}

// Safe JSON.parse + validation (SyntaxError | TypeError on failure)
const jsonResult = parseJSON(isUser, rawJsonString);

// Fallback on invalid input (great for config / env / storage)
const toPort = withDefault(isNumber({ integer: true, min: 1, max: 65535 }), 3000);
const port = toPort(maybePort);

// Reusable assertion function (annotate explicitly with GuardAssertion<T> for TS2775)
const assertUser: GuardAssertion<{ id: number; name: string }> = createAssert(isUser);
assertUser(unknownInput);
```

## Composable Object Shapes

Guards returned by `isObject` and `isStrictObject` expose a frozen, read-only `.shape` and `.strict` flag. `isObject`, `isStrictObject`, `isPick`, `isOmit`, `isPartial`, `extendObject`, and `mergeObjects` all accept **either** a raw shape or an existing `ObjectGuard`:

```typescript
import { extendObject, isNumber, isObject, isOmit, isPartial, isStrictObject, isString, mergeObjects } from "@frauschert/ts-guard";

const isUser = isStrictObject({
  id: isNumber(),
  name: isString(),
  password: isString(),
});

const isPublicUser = isOmit(isUser, ["password"]); // preserves strict: true
const isUserPatch = extendObject(isPartial(isPublicUser), { id: isNumber() });
const isAdmin = mergeObjects(isPublicUser, isObject({ role: isString() }));
```

## Benchmarks

Run the benchmark suite (built with `tinybench` against the compiled ESM bundle in `lib/`):

```bash
npm run bench
npm run bench -- --filter memoize
npm run bench -- --json
```

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

Please make sure to update tests and add a changeset (`npx changeset`) for user-facing changes.

## License

[MIT](./LICENSE)
