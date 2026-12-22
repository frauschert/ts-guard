import { execSync } from "child_process";
import { EventEmitter } from "events";
import * as fs from "fs";
import * as path from "path";

const rootDir = path.resolve(__dirname, "..");
const libDir = path.join(rootDir, "lib");

interface PackageExportTarget {
  types: string;
  default: string;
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
    if (!fs.existsSync(path.join(libDir, "index.js"))) {
      execSync("npx tsc --project tsconfig.json", { cwd: rootDir, stdio: "inherit" });
    }
  });

  it("should have all package.json export targets present on disk", () => {
    for (const [subpath, target] of Object.entries(pkg.exports)) {
      const defaultPath = path.resolve(rootDir, target.default);
      const typesPath = path.resolve(rootDir, target.types);
      expect({ subpath, file: target.default, exists: fs.existsSync(defaultPath) }).toEqual({
        subpath,
        file: target.default,
        exists: true,
      });
      expect({ subpath, file: target.types, exists: fs.existsSync(typesPath) }).toEqual({
        subpath,
        file: target.types,
        exists: true,
      });
    }
  });

  it("should not contain unresolved path aliases in emitted .js or .d.ts files", () => {
    const unresolvedPattern = /@guards\/|from\s+["']@types["']|require\(["']@types["']\)/;
    const emittedFiles = walkFiles(libDir).filter((file) => file.endsWith(".js") || file.endsWith(".d.ts"));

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
    const main = require(path.resolve(rootDir, pkg.exports["."].default));

    expect(main.isString()("hello")).toBe(true);
    expect(main.isString()(123)).toBe(false);

    const isPerson = main.isObject({ name: main.isString(), age: main.isNumber() });
    expect(isPerson({ name: "Ada", age: 30 })).toBe(true);
    expect(isPerson({ name: "Ada", age: "30" })).toBe(false);

    const memoizedIsString = main.memoize(main.isString());
    expect(memoizedIsString("ok")).toBe(true);
    expect(memoizedIsString(42)).toBe(false);
  });

  it("should load and run the './primitive' entry point via CommonJS require", () => {
    const primitive = require(path.resolve(rootDir, pkg.exports["./primitive"].default));

    expect(primitive.isString()("a")).toBe(true);
    expect(primitive.isNumber()(42)).toBe(true);
    expect(primitive.isBoolean()(true)).toBe(true);
  });

  it("should load and run the './compound' entry point via CommonJS require", async () => {
    const compound = require(path.resolve(rootDir, pkg.exports["./compound"].default));
    const primitive = require(path.resolve(rootDir, pkg.exports["./primitive"].default));

    expect(compound.isArrayOf(primitive.isNumber())([1, 2])).toBe(true);
    expect(compound.isObject({ ok: primitive.isBoolean() })({ ok: true })).toBe(true);
    expect(compound.isPromise()(Promise.resolve(1))).toBe(true);
    expect(compound.isPromise()({ then: () => {} })).toBe(false);
    await expect(compound.isPromiseOf(primitive.isNumber())(Promise.resolve(42))).resolves.toBe(true);
    await expect(compound.isPromiseOf(primitive.isNumber())(Promise.resolve("no"))).resolves.toBe(false);
  });

  it("should load and run the './node' entry point via CommonJS require", () => {
    const node = require(path.resolve(rootDir, pkg.exports["./node"].default));

    expect(node.isBuffer()(Buffer.from("hi"))).toBe(true);
    expect(node.isEventEmitter()(new EventEmitter())).toBe(true);
  });
});
