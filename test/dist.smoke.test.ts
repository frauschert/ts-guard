import { execFileSync, execSync } from "child_process";
import { EventEmitter } from "events";
import * as fs from "fs";
import * as path from "path";
import { Readable } from "stream";
import { pathToFileURL } from "url";

const rootDir = path.resolve(__dirname, "..");
const libDir = path.join(rootDir, "lib");

interface ExportCondition {
  types: string;
  default: string;
}

interface PackageExportTarget {
  import: ExportCondition;
  require: ExportCondition;
}

interface PackageJson {
  exports: Record<string, PackageExportTarget>;
}

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("built package (lib/) consumer smoke test", () => {
  const pkg: PackageJson = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));

  beforeAll(() => {
    if (!fs.existsSync(path.join(libDir, "index.js")) || !fs.existsSync(path.join(libDir, "index.mjs"))) {
      execSync("npm run build", { cwd: rootDir, stdio: "inherit" });
    }
  });

  it("should have all package.json export targets present on disk", () => {
    for (const [subpath, target] of Object.entries(pkg.exports)) {
      for (const condition of ["import", "require"] as const) {
        const defaultFile = target[condition].default;
        const typesFile = target[condition].types;
        expect({
          subpath,
          condition,
          file: defaultFile,
          exists: fs.existsSync(path.resolve(rootDir, defaultFile)),
        }).toEqual({
          subpath,
          condition,
          file: defaultFile,
          exists: true,
        });
        expect({
          subpath,
          condition,
          file: typesFile,
          exists: fs.existsSync(path.resolve(rootDir, typesFile)),
        }).toEqual({
          subpath,
          condition,
          file: typesFile,
          exists: true,
        });
      }
    }
  });

  it("should not contain unresolved path aliases in emitted JS or declaration files", () => {
    const unresolvedPattern = /@guards\/|from\s+["']@types["']|require\(["']@types["']\)/;
    const emittedFiles = walkFiles(libDir).filter(
      (file) => file.endsWith(".js") || file.endsWith(".mjs") || file.endsWith(".d.ts") || file.endsWith(".d.mts"),
    );

    expect(emittedFiles.length).toBeGreaterThan(0);

    for (const file of emittedFiles) {
      const content = fs.readFileSync(file, "utf8");
      expect({
        file: path.relative(rootDir, file),
        hasUnresolvedAlias: unresolvedPattern.test(content),
      }).toEqual({
        file: path.relative(rootDir, file),
        hasUnresolvedAlias: false,
      });
    }
  });

  it("should load and run the main '.' entry point via CommonJS require", () => {
    const main = require(path.resolve(rootDir, pkg.exports["."].require.default));

    expect(main.isString()("hello")).toBe(true);
    expect(main.isString()(123)).toBe(false);

    const isPerson = main.isObject({ name: main.isString(), age: main.isNumber() });
    expect(isPerson({ name: "Ada", age: 30 })).toBe(true);
    expect(isPerson({ name: "Ada", age: "30" })).toBe(false);
    expect(main.isObjectGuard()(isPerson)).toBe(true);
    expect(main.isOmit(isPerson, ["age"])({ name: "Ada" })).toBe(true);
    expect(main.extendObject(isPerson, { active: main.isBoolean() })({ name: "Ada", age: 30, active: true })).toBe(
      true,
    );
    expect(
      main.mergeObjects(isPerson, main.isObject({ role: main.isString() }))({ name: "Ada", age: 30, role: "admin" }),
    ).toBe(true);

    const memoizedIsString = main.memoize(main.isString());
    expect(memoizedIsString("ok")).toBe(true);
    expect(memoizedIsString(42)).toBe(false);
  });

  it("should load and run the './primitive' entry point via CommonJS require", () => {
    const primitive = require(path.resolve(rootDir, pkg.exports["./primitive"].require.default));

    expect(primitive.isString()("a")).toBe(true);
    expect(primitive.isNumber()(42)).toBe(true);
    expect(primitive.isBoolean()(true)).toBe(true);
    expect(primitive.isNull()(null)).toBe(true);
    expect(primitive.isUndefined()(undefined)).toBe(true);
  });

  it("should load and run the './compound' entry point via CommonJS require", async () => {
    const compound = require(path.resolve(rootDir, pkg.exports["./compound"].require.default));
    const primitive = require(path.resolve(rootDir, pkg.exports["./primitive"].require.default));

    expect(compound.isArrayOf(primitive.isNumber())([1, 2])).toBe(true);
    expect(compound.isArray()([])).toBe(true);
    expect(compound.isDate()(new Date())).toBe(true);
    expect(compound.isObject({ ok: primitive.isBoolean() })({ ok: true })).toBe(true);
    expect(compound.isPromise()(Promise.resolve(1))).toBe(true);
    expect(compound.isPromise()({ then: () => {} })).toBe(false);
    await expect(compound.isPromiseOf(primitive.isNumber())(Promise.resolve(42))).resolves.toBe(true);
    await expect(compound.isPromiseOf(primitive.isNumber())(Promise.resolve("no"))).resolves.toBe(false);

    const debug = require(path.resolve(rootDir, pkg.exports["./debug"].require.default));
    const userExplain = debug.explainObject({ name: debug.withLabel(primitive.isString(), "string") });
    expect(compound.parse(primitive.isString(), "hi")).toBe("hi");
    expect(() => compound.parse(userExplain, { name: 42 })).toThrow("name: expected string, received number");
    expect(compound.safeParse(primitive.isNumber(), 7)).toEqual({ ok: true, value: 7 });
    expect(compound.safeParse(primitive.isNumber(), "x").ok).toBe(false);
    expect(compound.parseJSON(userExplain, '{"name":"Ada"}')).toEqual({ ok: true, value: { name: "Ada" } });
    expect(compound.parseJSON(userExplain, '{"name":42}').error.message).toBe("name: expected string, received number");
    expect(compound.withDefault(primitive.isNumber(), 0)("bad")).toBe(0);
    const assertStr = compound.createAssert(primitive.isString());
    expect(() => assertStr(123)).toThrow(TypeError);

    expect(compound.isISODate()("2024-02-29")).toBe(true);
    expect(compound.isISODateTime()("2025-01-15T12:00:00Z")).toBe(true);
    expect(compound.isIP()("::1")).toBe(true);
    expect(compound.isSemVer()("1.2.3-rc.1")).toBe(true);
    expect(compound.isBase64()("YWJj")).toBe(true);
    expect(compound.isNonEmptyArray(primitive.isString())(["a"])).toBe(true);
    expect(compound.isIterable()([])).toBe(true);
    expect(compound.isAsyncIterable()(new Readable({ read() {} }))).toBe(true);
    expect(compound.isRecord(primitive.isString(), primitive.isNumber())({ a: 1 })).toBe(true);
    expect(compound.isDate({ min: new Date("2020-01-01") })(new Date("2025-01-01"))).toBe(true);
  });

  it("should load and run the './web' entry point via CommonJS require", () => {
    const web = require(path.resolve(rootDir, pkg.exports["./web"].require.default));
    expect(web.isAbortSignal()(new AbortController().signal)).toBe(true);
    expect(web.isArrayBuffer()(new ArrayBuffer(4))).toBe(true);
    expect(web.isBlob()(new Blob(["hi"]))).toBe(true);
    expect(web.isFile()(new File(["hi"], "hi.txt"))).toBe(true);
    expect(web.isFormData()(new FormData())).toBe(true);
    expect(web.isHeaders()(new Headers())).toBe(true);
    expect(web.isReadableStream()(new ReadableStream())).toBe(true);
    expect(web.isRequest()(new Request("https://example.com"))).toBe(true);
    expect(web.isResponse()(new Response("ok"))).toBe(true);
  });

  it("should load and run the './node' entry point via CommonJS require", () => {
    const node = require(path.resolve(rootDir, pkg.exports["./node"].require.default));

    expect(node.isBuffer()(Buffer.from("hi"))).toBe(true);
    expect(node.isEventEmitter()(new EventEmitter())).toBe(true);
    expect(node.isStream()(new Readable())).toBe(true);
  });

  it("should load and run the './debug' entry point via CommonJS require", () => {
    const debug = require(path.resolve(rootDir, pkg.exports["./debug"].require.default));
    const primitive = require(path.resolve(rootDir, pkg.exports["./primitive"].require.default));

    const userGuard = debug.explainObject({
      name: debug.withLabel(primitive.isString(), "string"),
    });
    const fail = debug.explain(userGuard, { name: 42 });
    expect(fail.ok).toBe(false);
    expect(debug.formatIssues(fail.issues)).toBe("name: expected string, received number");
    expect(debug.isExplainGuard()(userGuard)).toBe(true);
    expect(debug.isExplainGuard()(primitive.isString())).toBe(false);
  });

  it("should load and run the './standard' entry point via CommonJS require", () => {
    const standard = require(path.resolve(rootDir, pkg.exports["./standard"].require.default));
    const debug = require(path.resolve(rootDir, pkg.exports["./debug"].require.default));
    const primitive = require(path.resolve(rootDir, pkg.exports["./primitive"].require.default));

    const strSchema = standard.toStandardSchema(primitive.isString());
    expect(standard.isStandardSchema()(strSchema)).toBe(true);
    expect(strSchema["~standard"].validate("ok")).toEqual({ value: "ok" });
    expect(strSchema["~standard"].validate(1)).toEqual({ issues: [{ message: "Invalid value" }] });

    const userSchema = standard.toStandardSchema(
      debug.explainObject({ name: debug.withLabel(primitive.isString(), "string") }),
    );
    expect(userSchema["~standard"].validate({ name: 42 })).toEqual({
      issues: [{ message: "expected string, received number", path: ["name"] }],
    });
  });

  it("should load and run all entry points via native Node.js ESM import", () => {
    const mainUrl = pathToFileURL(path.resolve(rootDir, pkg.exports["."].import.default)).href;
    const primitiveUrl = pathToFileURL(path.resolve(rootDir, pkg.exports["./primitive"].import.default)).href;
    const compoundUrl = pathToFileURL(path.resolve(rootDir, pkg.exports["./compound"].import.default)).href;
    const nodeUrl = pathToFileURL(path.resolve(rootDir, pkg.exports["./node"].import.default)).href;
    const webUrl = pathToFileURL(path.resolve(rootDir, pkg.exports["./web"].import.default)).href;
    const debugUrl = pathToFileURL(path.resolve(rootDir, pkg.exports["./debug"].import.default)).href;
    const standardUrl = pathToFileURL(path.resolve(rootDir, pkg.exports["./standard"].import.default)).href;

    const script = `
      import assert from "node:assert/strict";
      import { EventEmitter } from "node:events";
      import { Readable } from "node:stream";
      import * as main from ${JSON.stringify(mainUrl)};
      import * as primitive from ${JSON.stringify(primitiveUrl)};
      import * as compound from ${JSON.stringify(compoundUrl)};
      import * as nodeGuards from ${JSON.stringify(nodeUrl)};
      import * as webGuards from ${JSON.stringify(webUrl)};
      import * as debug from ${JSON.stringify(debugUrl)};
      import * as standard from ${JSON.stringify(standardUrl)};

      assert.equal(main.isString()("hello"), true);
      assert.equal(main.isString()(123), false);

      const isPerson = main.isObject({ name: main.isString(), age: main.isNumber() });
      assert.equal(isPerson({ name: "Ada", age: 30 }), true);
      assert.equal(isPerson({ name: "Ada", age: "30" }), false);
      assert.equal(main.isObjectGuard()(isPerson), true);
      assert.equal(main.isOmit(isPerson, ["age"])({ name: "Ada" }), true);
      assert.equal(main.extendObject(isPerson, { active: main.isBoolean() })({ name: "Ada", age: 30, active: true }), true);
      assert.equal(
        main.mergeObjects(isPerson, main.isObject({ role: main.isString() }))({ name: "Ada", age: 30, role: "admin" }),
        true,
      );

      const memoizedIsString = main.memoize(main.isString());
      assert.equal(memoizedIsString("ok"), true);
      assert.equal(memoizedIsString(42), false);

      assert.equal(primitive.isString()("a"), true);
      assert.equal(primitive.isNumber()(42), true);
      assert.equal(primitive.isBoolean()(true), true);
      assert.equal(primitive.isNull()(null), true);
      assert.equal(primitive.isUndefined()(undefined), true);

      assert.equal(compound.isArrayOf(primitive.isNumber())([1, 2]), true);
      assert.equal(compound.isArray()([]), true);
      assert.equal(compound.isDate()(new Date()), true);
      assert.equal(compound.isPromise()(Promise.resolve(1)), true);
      assert.equal(compound.isPromise()({ then: () => {} }), false);
      assert.equal(await compound.isPromiseOf(primitive.isNumber())(Promise.resolve(42)), true);
      assert.equal(await compound.isPromiseOf(primitive.isNumber())(Promise.resolve("no")), false);

      assert.equal(nodeGuards.isBuffer()(Buffer.from("hi")), true);
      assert.equal(nodeGuards.isEventEmitter()(new EventEmitter()), true);
      assert.equal(nodeGuards.isStream()(new Readable()), true);

      const userGuard = debug.explainObject({ name: debug.withLabel(primitive.isString(), "string") });
      const debugFail = debug.explain(userGuard, { name: 42 });
      assert.equal(debugFail.ok, false);
      assert.equal(debug.formatIssues(debugFail.issues), "name: expected string, received number");
      assert.equal(debug.isExplainGuard()(userGuard), true);
      assert.equal(debug.isExplainGuard()(primitive.isString()), false);

      const strSchema = standard.toStandardSchema(primitive.isString());
      assert.equal(standard.isStandardSchema()(strSchema), true);
      assert.deepEqual(strSchema["~standard"].validate("ok"), { value: "ok" });
      assert.deepEqual(strSchema["~standard"].validate(1), { issues: [{ message: "Invalid value" }] });

      const userSchema = standard.toStandardSchema(userGuard);
      assert.deepEqual(userSchema["~standard"].validate({ name: 42 }), {
        issues: [{ message: "expected string, received number", path: ["name"] }],
      });

      assert.equal(compound.parse(primitive.isString(), "hi"), "hi");
      assert.throws(() => compound.parse(userGuard, { name: 42 }), /name: expected string, received number/);
      assert.deepEqual(compound.safeParse(primitive.isNumber(), 7), { ok: true, value: 7 });
      assert.equal(compound.safeParse(primitive.isNumber(), "x").ok, false);
      assert.deepEqual(compound.parseJSON(userGuard, '{"name":"Ada"}'), { ok: true, value: { name: "Ada" } });
      assert.equal(compound.parseJSON(userGuard, '{"name":42}').error.message, "name: expected string, received number");
      assert.equal(compound.withDefault(primitive.isNumber(), 0)("bad"), 0);
      const assertStr = compound.createAssert(primitive.isString());
      assert.throws(() => assertStr(123), TypeError);

      assert.equal(compound.isISODate()("2024-02-29"), true);
      assert.equal(compound.isISODateTime()("2025-01-15T12:00:00Z"), true);
      assert.equal(compound.isIP()("::1"), true);
      assert.equal(compound.isSemVer()("1.2.3-rc.1"), true);
      assert.equal(compound.isBase64()("YWJj"), true);
      assert.equal(compound.isNonEmptyArray(primitive.isString())(["a"]), true);
      assert.equal(compound.isIterable()([]), true);
      assert.equal(compound.isAsyncIterable()(new Readable({ read() {} })), true);
      assert.equal(compound.isRecord(primitive.isString(), primitive.isNumber())({ a: 1 }), true);
      assert.equal(compound.isDate({ min: new Date("2020-01-01") })(new Date("2025-01-01")), true);

      assert.equal(webGuards.isAbortSignal()(new AbortController().signal), true);
      assert.equal(webGuards.isArrayBuffer()(new ArrayBuffer(4)), true);
      assert.equal(webGuards.isBlob()(new Blob(["hi"])), true);
      assert.equal(webGuards.isFile()(new File(["hi"], "hi.txt")), true);
      assert.equal(webGuards.isFormData()(new FormData()), true);
      assert.equal(webGuards.isHeaders()(new Headers()), true);
      assert.equal(webGuards.isReadableStream()(new ReadableStream()), true);
      assert.equal(webGuards.isRequest()(new Request("https://example.com")), true);
      assert.equal(webGuards.isResponse()(new Response("ok")), true);
    `;

    execFileSync(process.execPath, ["--input-type=module", "-e", script], {
      cwd: rootDir,
      stdio: "pipe",
    });
  });
});
