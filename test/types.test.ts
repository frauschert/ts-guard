import {
  type AsyncGuard,
  type Guard,
  type MemoizeOptions,
  type TypeOf,
  isArray,
  isArrayOf,
  isBigInt,
  isBoolean,
  isDate,
  isDefined,
  isEmail,
  isEnum,
  isError,
  isHexColor,
  isInstanceOf,
  isIntersection,
  isLiteral,
  isMap,
  isNull,
  isNumber,
  isObject,
  isOneOf,
  isOptional,
  isPromise,
  isPromiseOf,
  isRecord,
  isRegExp,
  isSet,
  isString,
  isSymbol,
  isTuple,
  isURL,
  isURLString,
  isUndefined,
  isUnion,
  isUUID,
  memoize,
} from "../src";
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
  EnumLike,
  Guard as CompoundGuard,
  Primitive,
  TypeOf as CompoundTypeOf,
  URLConstraints,
  UUIDConstraints,
  UUIDVersion,
} from "../src/guards/compound";
import type { AsyncGuard as NodeAsyncGuard, Guard as NodeGuard, TypeOf as NodeTypeOf } from "../src/guards/node";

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
});
