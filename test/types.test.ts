import {
  type AsyncGuard,
  type ErrorMessage,
  type Guard,
  type GuardAssertion,
  type MemoizeOptions,
  type MergeShapes,
  type ObjectGuard,
  type ObjectShapeSource,
  type ParseJSONResult,
  type PartialShape,
  type SafeParseFailure,
  type SafeParseResult,
  type SafeParseSuccess,
  type TypeOf,
  assertGuard,
  createAssert,
  extendObject,
  isArray,
  isArrayOf,
  isAsyncIterable,
  isBase64,
  isBigInt,
  isBoolean,
  isDate,
  isDefined,
  isDiscriminatedUnion,
  isEmail,
  isEnum,
  isError,
  isHexColor,
  isInstanceOf,
  isIntersection,
  isIP,
  isIPv4,
  isIPv6,
  isISODate,
  isISODateTime,
  isIterable,
  isJSON,
  isLazy,
  isLiteral,
  isMap,
  isNonEmptyArray,
  isNot,
  isNull,
  isNullable,
  isNullish,
  isNumber,
  isObject,
  isObjectGuard,
  isOmit,
  isOneOf,
  isOptional,
  isPartial,
  isPick,
  isPlainObject,
  isPromise,
  isPromiseOf,
  isRecord,
  isRegExp,
  isSemVer,
  isSet,
  isStrictObject,
  isString,
  isSymbol,
  isTuple,
  isTypedArray,
  isURL,
  isURLString,
  isUndefined,
  isUnion,
  isUUID,
  memoize,
  mergeObjects,
  parse,
  parseJSON,
  refine,
  safeParse,
  withDefault,
} from "../src";
import {
  type ExplainGuard,
  type ExplainGuardPredicate,
  type ExplainResult,
  explain,
  explainObject,
  isExplainGuard,
  withLabel,
} from "../src/debug";
import type {
  AsyncGuard as PrimitiveAsyncGuard,
  BigIntConstraints,
  Guard as PrimitiveGuard,
  NumberConstraints,
  StringConstraints,
  TypeOf as PrimitiveTypeOf,
} from "../src/guards/primitive";
import type {
  AbstractConstructor,
  ArrayConstraints,
  AsyncGuard as CompoundAsyncGuard,
  Base64Constraints,
  DateConstraints,
  EnumLike,
  ErrorMessage as CompoundErrorMessage,
  Guard as CompoundGuard,
  GuardAssertion as CompoundGuardAssertion,
  IPConstraints,
  ISODateTimeConstraints,
  JsonValue,
  NonEmptyArray,
  ParseJSONResult as CompoundParseJSONResult,
  Primitive,
  RecordType,
  SafeParseFailure as CompoundSafeParseFailure,
  SafeParseResult as CompoundSafeParseResult,
  SafeParseSuccess as CompoundSafeParseSuccess,
  TypeOf as CompoundTypeOf,
  TypedArray,
  URLConstraints,
  UUIDConstraints,
  UUIDVersion,
} from "../src/guards/compound";
import type { AsyncGuard as NodeAsyncGuard, Guard as NodeGuard, TypeOf as NodeTypeOf } from "../src/guards/node";
import {
  type AsyncGuard as WebAsyncGuard,
  type Guard as WebGuard,
  type TypeOf as WebTypeOf,
  isAbortSignal,
  isArrayBuffer,
  isBlob,
  isFile,
  isFormData,
  isHeaders,
  isReadableStream,
  isRequest,
  isResponse,
} from "../src/guards/web";
import {
  type AsyncGuard as StandardAsyncGuard,
  type Guard as StandardEntryGuard,
  type StandardGuard,
  type StandardGuardProps,
  type StandardSchemaOptions,
  type StandardSchemaV1,
  type TypeOf as StandardTypeOf,
  isStandardSchema,
  toStandardSchema,
} from "../src/standard";

type AssertEqual<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

function assertType<T extends true>(_?: T): void {}

describe("compile-time type inference", () => {
  it("should infer exact types for primitive guards", () => {
    const _s = isString();
    const _n = isNumber();
    const _b = isBoolean();
    const _bi = isBigInt();
    const _sym = isSymbol();
    const _nu = isNull();
    const _u = isUndefined();

    assertType<AssertEqual<TypeOf<typeof _s>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _n>, number>>(true);
    assertType<AssertEqual<TypeOf<typeof _b>, boolean>>(true);
    assertType<AssertEqual<TypeOf<typeof _bi>, bigint>>(true);
    assertType<AssertEqual<TypeOf<typeof _sym>, symbol>>(true);
    assertType<AssertEqual<TypeOf<typeof _nu>, null>>(true);
    assertType<AssertEqual<TypeOf<typeof _u>, undefined>>(true);

    expect(_s("ok")).toBe(true);
  });

  it("should infer exact types for compound guards", () => {
    const _arr = isArray();
    const _arrStr = isArrayOf(isString());
    const _tup = isTuple([isString(), isNumber()] as const);
    const obj = isObject({
      name: isString(),
      age: isNumber(),
      email: isOptional(isString()),
    });
    const _rec = isRecord(isNumber());
    const _uni = isUnion([isString(), isNumber()] as const);
    const _interMutable = isIntersection([isObject({ a: isString() }), isObject({ b: isNumber() })]);
    const _interReadonly = isIntersection([isObject({ a: isString() }), isObject({ b: isNumber() })] as const);

    enum Mode {
      Fast = "FAST",
      Slow = "SLOW",
    }
    const modeConst = { Light: "LIGHT", Dark: "DARK" } as const;

    const _e = isEnum(Mode);
    const _ec = isEnum(modeConst);
    const _lit = isLiteral("hello");
    const _one = isOneOf(["a", 1, true] as const);
    const _m = isMap(isString(), isNumber());
    const _st = isSet(isBoolean());
    const _d = isDate();
    const _re = isRegExp();
    const _err = isError();
    const _url = isURL();
    const _urlStr = isURLString();
    const _email = isEmail();
    const _hex = isHexColor();
    const _uuid = isUUID();
    abstract class AbstractBase {
      abstract id: string;
    }
    const _inst = isInstanceOf(AbstractBase);
    const _def = isDefined();
    const _pr = isPromise();

    assertType<AssertEqual<TypeOf<typeof _arr>, unknown[]>>(true);
    assertType<AssertEqual<TypeOf<typeof _arrStr>, string[]>>(true);
    assertType<AssertEqual<TypeOf<typeof _tup>, readonly [string, number]>>(true);
    assertType<AssertEqual<TypeOf<typeof obj>, { name: string; age: number; email?: string | undefined }>>(true);
    assertType<AssertEqual<TypeOf<typeof _rec>, Record<string, number>>>(true);
    assertType<AssertEqual<TypeOf<typeof _uni>, string | number>>(true);
    assertType<AssertEqual<TypeOf<typeof _interMutable>, { a: string } & { b: number }>>(true);
    assertType<AssertEqual<TypeOf<typeof _interReadonly>, { a: string } & { b: number }>>(true);
    assertType<AssertEqual<TypeOf<typeof _e>, Mode.Fast | Mode.Slow>>(true);
    assertType<[TypeOf<typeof _e>] extends [Mode] ? ([Mode] extends [TypeOf<typeof _e>] ? true : false) : false>(true);
    assertType<AssertEqual<TypeOf<typeof _ec>, "LIGHT" | "DARK">>(true);
    assertType<AssertEqual<TypeOf<typeof _lit>, "hello">>(true);
    assertType<AssertEqual<TypeOf<typeof _one>, "a" | 1 | true>>(true);
    assertType<AssertEqual<TypeOf<typeof _m>, Map<string, number>>>(true);
    assertType<AssertEqual<TypeOf<typeof _st>, Set<boolean>>>(true);
    assertType<AssertEqual<TypeOf<typeof _d>, Date>>(true);
    assertType<AssertEqual<TypeOf<typeof _re>, RegExp>>(true);
    assertType<AssertEqual<TypeOf<typeof _err>, Error>>(true);
    assertType<AssertEqual<TypeOf<typeof _url>, URL>>(true);
    assertType<AssertEqual<TypeOf<typeof _urlStr>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _email>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _hex>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _uuid>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _inst>, AbstractBase>>(true);
    assertType<AssertEqual<TypeOf<typeof _def>, NonNullable<unknown>>>(true);
    assertType<AssertEqual<TypeOf<typeof _pr>, Promise<unknown>>>(true);

    const missingRequired: TypeOf<typeof obj> = {
      name: "Ada",
      age: 36,
    };
    expect(obj(missingRequired)).toBe(true);

    // @ts-expect-error required property "name" cannot be omitted
    const invalidObj: TypeOf<typeof obj> = { age: 36 };
    expect(obj(invalidObj)).toBe(false);

    // @ts-expect-error isPromise does not accept a value guard
    const invalidPromiseGuard = isPromise(isString());
    expect(invalidPromiseGuard(Promise.resolve("x"))).toBe(true);

    // @ts-expect-error invalid enum object value type
    expect(() => isEnum({ Bad: true } as const)).not.toThrow();
  });

  it("should type isPromiseOf as AsyncGuard and preserve Guard<T> in memoize", async () => {
    const pNum = isPromiseOf(isNumber());
    const memoStr = memoize(isString());

    assertType<AssertEqual<typeof pNum, AsyncGuard>>(true);
    assertType<AssertEqual<AssertEqual<typeof pNum, Guard<Promise<number>>>, false>>(true);
    assertType<AssertEqual<typeof memoStr, Guard<string>>>(true);

    await expect(pNum(Promise.resolve(1))).resolves.toBe(true);
    expect(memoStr("ok")).toBe(true);
  });

  it("should export core and constraint types from all sub-entrypoints", () => {
    assertType<AssertEqual<Guard<string>, PrimitiveGuard<string>>>(true);
    assertType<AssertEqual<Guard<string>, CompoundGuard<string>>>(true);
    assertType<AssertEqual<Guard<string>, NodeGuard<string>>>(true);
    assertType<AssertEqual<AsyncGuard, PrimitiveAsyncGuard>>(true);
    assertType<AssertEqual<AsyncGuard, CompoundAsyncGuard>>(true);
    assertType<AssertEqual<AsyncGuard, NodeAsyncGuard>>(true);
    assertType<AssertEqual<TypeOf<Guard<number>>, PrimitiveTypeOf<Guard<number>>>>(true);
    assertType<AssertEqual<TypeOf<Guard<number>>, CompoundTypeOf<Guard<number>>>>(true);
    assertType<AssertEqual<TypeOf<Guard<number>>, NodeTypeOf<Guard<number>>>>(true);

    const strOpts: StringConstraints = { minLength: 1 };
    const numOpts: NumberConstraints = { min: 0 };
    const bigOpts: BigIntConstraints = { min: 0n };
    const arrOpts: ArrayConstraints = { unique: true };
    const urlOpts: URLConstraints = { protocols: ["https"] };
    const uuidVer: UUIDVersion = 4;
    const uuidOpts: UUIDConstraints = { version: uuidVer };
    const memoOpts: MemoizeOptions = { maxSize: 10 };
    const prim: Primitive = "ok";
    const enumObj: EnumLike = { A: "a" };
    abstract class Base {}
    const _ctor: AbstractConstructor<Base> = Base;
    assertType<AssertEqual<typeof _ctor, AbstractConstructor<Base>>>(true);

    expect([strOpts, numOpts, bigOpts, arrOpts, urlOpts, uuidOpts, memoOpts, prim, enumObj]).toHaveLength(9);
  });

  it("should infer exact types for new combinators and guards", () => {
    const _nullable = isNullable(isString());
    const _nullish = isNullish(isNumber());
    const _plain = isPlainObject();
    const _json = isJSON();
    const _typedArr = isTypedArray();
    const _lazy = isLazy(() => isString());

    const shape = {
      id: isNumber(),
      name: isString(),
      email: isOptional(isString()),
    };
    const _strict = isStrictObject(shape);
    const _partial = isPartial(shape);
    const _picked = isPick(shape, ["id", "name"]);
    const _omitted = isOmit(shape, ["email"]);
    const _disc = isDiscriminatedUnion("kind", {
      a: isObject({ kind: isLiteral("a"), value: isNumber() }),
      b: isObject({ kind: isLiteral("b"), label: isString() }),
    });

    assertType<AssertEqual<TypeOf<typeof _nullable>, string | null>>(true);
    assertType<AssertEqual<TypeOf<typeof _nullish>, number | null | undefined>>(true);
    assertType<AssertEqual<TypeOf<typeof _plain>, Record<string, unknown>>>(true);
    assertType<AssertEqual<TypeOf<typeof _json>, JsonValue>>(true);
    assertType<AssertEqual<TypeOf<typeof _typedArr>, TypedArray>>(true);
    assertType<AssertEqual<TypeOf<typeof _lazy>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _strict>, { id: number; name: string; email?: string | undefined }>>(true);
    assertType<AssertEqual<TypeOf<typeof _partial>, { id?: number; name?: string; email?: string | undefined }>>(true);
    assertType<AssertEqual<TypeOf<typeof _picked>, { id: number; name: string }>>(true);
    assertType<AssertEqual<TypeOf<typeof _omitted>, { id: number; name: string }>>(true);
    assertType<AssertEqual<TypeOf<typeof _disc>, { kind: "a"; value: number } | { kind: "b"; label: string }>>(true);

    const mixed: string | number = 10;
    const isNotStr = isNot(isString());
    if (isNotStr(mixed)) {
      const _num: number = mixed;
      assertType<AssertEqual<typeof _num, number>>(true);
    }

    const unknownVal: unknown = "ok";
    assertGuard(isString(), unknownVal);
    const _asserted: string = unknownVal;
    assertType<AssertEqual<typeof _asserted, string>>(true);
    expect(_asserted).toBe("ok");
  });

  it("should infer exact types for refine and debug explain helpers", () => {
    type BrandedId = string & { readonly __brand: "BrandedId" };
    const isEven = refine(isNumber({ integer: true }), (n) => n % 2 === 0);
    const isBrandedId = refine(isString(), (s): s is BrandedId => s.startsWith("id_"));

    assertType<AssertEqual<TypeOf<typeof isEven>, number>>(true);
    assertType<AssertEqual<TypeOf<typeof isBrandedId>, BrandedId>>(true);

    const userExplain = explainObject({
      id: withLabel(isBrandedId, "BrandedId"),
      score: withLabel(isEven, "even integer"),
    });

    const _asExplain: ExplainGuard<{ id: BrandedId; score: number }> = userExplain;
    const _asGuard: Guard<{ id: BrandedId; score: number }> = userExplain;
    const result = explain(userExplain, { id: "id_1", score: 2 });

    assertType<AssertEqual<typeof _asExplain, ExplainGuard<{ id: BrandedId; score: number }>>>(true);
    assertType<AssertEqual<typeof _asGuard, Guard<{ id: BrandedId; score: number }>>>(true);
    assertType<AssertEqual<typeof result, ExplainResult<{ id: BrandedId; score: number }>>>(true);

    expect(result.ok).toBe(true);

    const checkExplain: ExplainGuardPredicate = isExplainGuard();
    assertType<AssertEqual<TypeOf<ReturnType<typeof isExplainGuard>>, ExplainGuard<unknown>>>(true);
    const _asExplainGuardCheck: Guard<ExplainGuard<unknown>> = checkExplain;

    const typedGuard: Guard<{ id: number }> = isObject({ id: isNumber() });
    if (checkExplain(typedGuard)) {
      assertType<AssertEqual<typeof typedGuard, ExplainGuard<{ id: number }>>>(true);
    }

    const unknownCandidate: unknown = userExplain;
    if (checkExplain(unknownCandidate)) {
      assertType<AssertEqual<typeof unknownCandidate, ExplainGuard<unknown>>>(true);
    }

    expect(_asExplainGuardCheck(userExplain)).toBe(true);
  });

  it("should infer exact types for the standard schema adapter", () => {
    assertType<AssertEqual<Guard<string>, StandardEntryGuard<string>>>(true);
    assertType<AssertEqual<AsyncGuard, StandardAsyncGuard>>(true);
    assertType<AssertEqual<TypeOf<Guard<number>>, StandardTypeOf<Guard<number>>>>(true);

    const objGuard = isObject({
      name: isString(),
      age: isNumber(),
      email: isOptional(isString()),
    });
    const opts: StandardSchemaOptions = { message: "bad input" };
    const objSchema = toStandardSchema(objGuard, opts);
    type ExpectedObj = { name: string; age: number; email?: string | undefined };

    assertType<AssertEqual<typeof objSchema, StandardGuard<ExpectedObj>>>(true);
    assertType<AssertEqual<StandardSchemaV1.InferInput<typeof objSchema>, ExpectedObj>>(true);
    assertType<AssertEqual<StandardSchemaV1.InferOutput<typeof objSchema>, ExpectedObj>>(true);
    assertType<AssertEqual<TypeOf<typeof objSchema>, ExpectedObj>>(true);

    const _asAnyStandard: StandardSchemaV1 = objSchema;
    const _asTypedStandard: StandardSchemaV1<ExpectedObj, ExpectedObj> = objSchema;
    const _asGuard: Guard<ExpectedObj> = objSchema;
    const _props: StandardGuardProps<ExpectedObj> = objSchema["~standard"];
    const validateResult = _props.validate({ name: "Ada", age: 36 });
    assertType<AssertEqual<typeof validateResult, StandardSchemaV1.Result<ExpectedObj>>>(true);

    const explainSchema = toStandardSchema(
      explainObject({
        id: withLabel(isNumber(), "number"),
      }),
    );
    assertType<AssertEqual<StandardSchemaV1.InferInput<typeof explainSchema>, { id: number }>>(true);
    assertType<AssertEqual<StandardSchemaV1.InferOutput<typeof explainSchema>, { id: number }>>(true);

    const stdGuard = isStandardSchema();
    assertType<AssertEqual<TypeOf<typeof stdGuard>, StandardSchemaV1>>(true);

    expect(stdGuard(_asAnyStandard)).toBe(true);
    expect(stdGuard(_asTypedStandard)).toBe(true);
    expect(stdGuard(explainSchema)).toBe(true);
    expect(_asGuard({ name: "Ada", age: 36 })).toBe(true);
    expect(validateResult.issues).toBeUndefined();
  });

  it("should infer exact types for parsing and assertion helpers", () => {
    assertType<AssertEqual<ErrorMessage, CompoundErrorMessage>>(true);
    assertType<AssertEqual<GuardAssertion<string>, CompoundGuardAssertion<string>>>(true);
    assertType<AssertEqual<SafeParseSuccess<string>, CompoundSafeParseSuccess<string>>>(true);
    assertType<AssertEqual<SafeParseFailure, CompoundSafeParseFailure>>(true);
    assertType<AssertEqual<SafeParseResult<string>, CompoundSafeParseResult<string>>>(true);
    assertType<AssertEqual<ParseJSONResult<string>, CompoundParseJSONResult<string>>>(true);

    const isUser = isObject({ id: isNumber(), name: isString() });
    type User = { id: number; name: string };

    const parsed = parse(isUser, { id: 1, name: "Ada" });
    assertType<AssertEqual<typeof parsed, User>>(true);

    const safe = safeParse(isUser, { id: 1, name: "Ada" });
    assertType<AssertEqual<typeof safe, SafeParseResult<User>>>(true);
    if (safe.ok) {
      assertType<AssertEqual<typeof safe.value, User>>(true);
    } else {
      assertType<AssertEqual<typeof safe.error, TypeError>>(true);
    }

    const jsonRes = parseJSON(isUser, '{"id":1,"name":"Ada"}');
    assertType<AssertEqual<typeof jsonRes, ParseJSONResult<User>>>(true);
    if (jsonRes.ok) {
      assertType<AssertEqual<typeof jsonRes.value, User>>(true);
    } else {
      assertType<AssertEqual<typeof jsonRes.error, SyntaxError | TypeError>>(true);
    }

    const toChoice = withDefault(isOneOf(["a", "b"] as const), "a");
    assertType<AssertEqual<typeof toChoice, (value: unknown) => "a" | "b">>(true);

    // @ts-expect-error fallback must match guard type without widening
    const _invalidFallback = withDefault(isOneOf(["a", "b"] as const), "c");
    expect(_invalidFallback("a")).toBe("a");

    const assertStr: GuardAssertion<string> = createAssert(isString());
    const unknownVal: unknown = "hello";
    assertStr(unknownVal);
    assertType<AssertEqual<typeof unknownVal, string>>(true);

    expect(parsed).toEqual({ id: 1, name: "Ada" });
    expect(safe.ok).toBe(true);
    expect(jsonRes.ok).toBe(true);
    expect(toChoice("z")).toBe("a");
    expect(unknownVal).toBe("hello");
  });

  it("should infer exact types for composable ObjectGuard shapes", () => {
    const isUser = isObject({
      id: isNumber(),
      name: isString(),
      email: isOptional(isString()),
    });
    const isStrictUser = isStrictObject(isUser);

    const _checkObj = isObjectGuard();
    assertType<AssertEqual<TypeOf<typeof _checkObj>, ObjectGuard<Record<string, unknown>>>>(true);

    const _src: ObjectShapeSource<{ id: number }> = isObject({ id: isNumber() });
    const _mergedShape: MergeShapes<{ id: string; ok: boolean }, { id: number }> = { id: 1, ok: true };
    const _partialShape: PartialShape<{ id: number }> = { id: undefined };

    const picked = isPick(isUser, ["id", "name"]);
    const omitted = isOmit(isStrictUser, ["email"]);
    const partial = isPartial(isUser);
    const extended = extendObject(isUser, { id: isString(), email: isString(), active: isBoolean() });
    const merged = mergeObjects(isUser, isObject({ id: isString(), role: isString() }));
    const chained = extendObject(isPartial(isStrictUser), { id: isNumber() });

    assertType<AssertEqual<TypeOf<typeof isStrictUser>, { id: number; name: string; email?: string | undefined }>>(
      true,
    );
    assertType<AssertEqual<TypeOf<typeof picked>, { id: number; name: string }>>(true);
    assertType<AssertEqual<TypeOf<typeof omitted>, { id: number; name: string }>>(true);
    assertType<AssertEqual<TypeOf<typeof partial>, { id?: number; name?: string; email?: string | undefined }>>(true);
    assertType<AssertEqual<TypeOf<typeof extended>, { id: string; name: string; email: string; active: boolean }>>(
      true,
    );
    assertType<
      AssertEqual<TypeOf<typeof merged>, { id: string; name: string; email?: string | undefined; role: string }>
    >(true);
    assertType<AssertEqual<TypeOf<typeof chained>, { id: number; name?: string; email?: string | undefined }>>(true);

    // @ts-expect-error invalid key for picked ObjectGuard
    expect(isPick(isUser, ["bogus"])).toBeDefined();
    // @ts-expect-error invalid key for omitted ObjectGuard
    expect(isOmit(isUser, ["bogus"])).toBeDefined();

    expect(_checkObj(isUser)).toBe(true);
    expect([_src, _mergedShape, _partialShape, picked, omitted, partial, extended, merged, chained]).toHaveLength(9);
  });

  it("should infer exact types for real-world guards, constraints, and web entry point", () => {
    assertType<AssertEqual<Guard<string>, WebGuard<string>>>(true);
    assertType<AssertEqual<AsyncGuard, WebAsyncGuard>>(true);
    assertType<AssertEqual<TypeOf<Guard<number>>, WebTypeOf<Guard<number>>>>(true);

    const dateOpts: DateConstraints = { min: new Date(0), max: new Date() };
    const dtOpts: ISODateTimeConstraints = { requireTimezone: false, allowOffset: true };
    const ipOpts: IPConstraints = { version: 4 };
    const b64Opts: Base64Constraints = { urlSafe: true, padding: false };

    const _constrainedDate = isDate(dateOpts);
    const _recStr = isRecord(isString(), isNumber());
    const _recUnion = isRecord(isOneOf(["a", "b"] as const), isNumber());
    const _nonEmpty = isNonEmptyArray(isString());
    const _iter = isIterable();
    const _asyncIter = isAsyncIterable();
    const _isoDate = isISODate();
    const _isoDt = isISODateTime(dtOpts);
    const _ip = isIP(ipOpts);
    const _ipv4 = isIPv4();
    const _ipv6 = isIPv6();
    const _semver = isSemVer();
    const _b64 = isBase64(b64Opts);

    assertType<AssertEqual<TypeOf<typeof _constrainedDate>, Date>>(true);
    assertType<AssertEqual<RecordType<string, number>, Record<string, number>>>(true);
    assertType<AssertEqual<TypeOf<typeof _recStr>, Record<string, number>>>(true);
    assertType<AssertEqual<TypeOf<typeof _recUnion>, Partial<Record<"a" | "b", number>>>>(true);
    assertType<AssertEqual<TypeOf<typeof _nonEmpty>, NonEmptyArray<string>>>(true);
    assertType<AssertEqual<TypeOf<typeof _nonEmpty>, [string, ...string[]]>>(true);
    assertType<AssertEqual<TypeOf<typeof _iter>, Iterable<unknown>>>(true);
    assertType<AssertEqual<TypeOf<typeof _asyncIter>, AsyncIterable<unknown>>>(true);
    assertType<AssertEqual<TypeOf<typeof _isoDate>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _isoDt>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _ip>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _ipv4>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _ipv6>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _semver>, string>>(true);
    assertType<AssertEqual<TypeOf<typeof _b64>, string>>(true);

    const _sig = isAbortSignal();
    const _ab = isArrayBuffer();
    const _blob = isBlob();
    const _file = isFile();
    const _fd = isFormData();
    const _hdr = isHeaders();
    const _rs = isReadableStream();
    const _req = isRequest();
    const _res = isResponse();

    assertType<AssertEqual<TypeOf<typeof _sig>, AbortSignal>>(true);
    assertType<AssertEqual<TypeOf<typeof _ab>, ArrayBuffer>>(true);
    assertType<AssertEqual<TypeOf<typeof _blob>, Blob>>(true);
    assertType<AssertEqual<TypeOf<typeof _file>, File>>(true);
    assertType<AssertEqual<TypeOf<typeof _fd>, FormData>>(true);
    assertType<AssertEqual<TypeOf<typeof _hdr>, Headers>>(true);
    assertType<AssertEqual<TypeOf<typeof _rs>, ReadableStream<unknown>>>(true);
    assertType<AssertEqual<TypeOf<typeof _req>, Request>>(true);
    assertType<AssertEqual<TypeOf<typeof _res>, Response>>(true);

    expect([
      _constrainedDate,
      _recStr,
      _recUnion,
      _nonEmpty,
      _iter,
      _asyncIter,
      _isoDate,
      _isoDt,
      _ip,
      _ipv4,
      _ipv6,
      _semver,
      _b64,
      _sig,
      _ab,
      _blob,
      _file,
      _fd,
      _hdr,
      _rs,
      _req,
      _res,
    ]).toHaveLength(22);
  });
});
