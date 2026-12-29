import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import { Bench } from "tinybench";
import {
  isArrayOf,
  isBigInt,
  isBoolean,
  isDate,
  isEmail,
  isEnum,
  isError,
  isHexColor,
  isIntersection,
  isMap,
  isNull,
  isNumber,
  isObject,
  isOneOf,
  isOptional,
  isRecord,
  isRegExp,
  isSet,
  isString,
  isTuple,
  isURL,
  isURLString,
  isUUID,
  isUnion,
  memoize,
} from "../lib/index.mjs";
import { isBuffer, isEventEmitter, isStream } from "../lib/guards/node.mjs";

function parseArgs(argv) {
  let filter = "";
  let json = false;
  let time = 200;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--filter" && argv[i + 1] !== undefined) {
      filter = argv[++i].toLowerCase();
    } else if (arg.startsWith("--filter=")) {
      filter = arg.slice("--filter=".length).toLowerCase();
    } else if (arg === "--time" && argv[i + 1] !== undefined) {
      const parsed = Number(argv[++i]);
      if (Number.isFinite(parsed) && parsed > 0) {
        time = parsed;
      }
    } else if (arg.startsWith("--time=")) {
      const parsed = Number(arg.slice("--time=".length));
      if (Number.isFinite(parsed) && parsed > 0) {
        time = parsed;
      }
    }
  }

  return { filter, json, time };
}

// Pre-allocated guards and inputs so callbacks measure guard execution only.
const strGuard = isString();
const strConstrainedGuard = isString({ minLength: 3, maxLength: 32, pattern: /^[a-z]+$/ });
const numGuard = isNumber();
const numConstrainedGuard = isNumber({ min: 0, max: 100, integer: true, positive: true });
const boolGuard = isBoolean();
const nullGuard = isNull();
const bigIntGuard = isBigInt({ min: 0n, max: 1000n });

const flatUserGuard = isObject({
  name: isString(),
  age: isNumber(),
  active: isBoolean(),
  email: isOptional(isString()),
});

const nestedPayloadGuard = isObject({
  id: isNumber({ integer: true, positive: true }),
  name: isString({ minLength: 1 }),
  email: isEmail(),
  tags: isArrayOf(isString()),
  address: isObject({
    city: isString(),
    zip: isString(),
    country: isString(),
  }),
});

const handwrittenFlatUser = (x) =>
  typeof x === "object" &&
  x !== null &&
  !Array.isArray(x) &&
  typeof x.name === "string" &&
  typeof x.age === "number" &&
  !Number.isNaN(x.age) &&
  typeof x.active === "boolean" &&
  (x.email === undefined || typeof x.email === "string");

const numArrGuard = isArrayOf(isNumber());
const uniqueNumArrGuard = isArrayOf(isNumber(), { unique: true });
const tupleGuard = isTuple([isString(), isNumber(), isBoolean()]);
const recordGuard = isRecord(isNumber());
const mapGuard = isMap(isString(), isNumber());
const setGuard = isSet(isNumber());

const unionGuard = isUnion([isString(), isNumber(), isBoolean()]);
const intersectionGuard = isIntersection([
  isObject({ name: isString(), age: isNumber() }),
  isObject({ role: isString(), active: isBoolean() }),
]);
const Status = { Active: "ACTIVE", Pending: "PENDING", Inactive: "INACTIVE", Archived: "ARCHIVED" };
const enumGuard = isEnum(Status);
const oneOfGuard = isOneOf(["admin", "editor", "viewer", "guest"]);

const emailGuard = isEmail();
const uuidGuard = isUUID({ version: 4 });
const hexGuard = isHexColor();
const urlGuard = isURL({ protocols: ["https"] });
const urlStringGuard = isURLString({ protocols: ["https"] });
const dateGuard = isDate();
const regExpGuard = isRegExp();
const errorGuard = isError();

const memoizedNestedGuard = memoize(nestedPayloadGuard);
const memoizedEmailGuard = memoize(emailGuard);

const bufferGuard = isBuffer();
const emitterGuard = isEventEmitter();
const streamGuard = isStream();

const flatUserValid = { name: "Ada", age: 36, active: true, email: "ada@example.com" };
const flatUserInvalid = { name: "Ada", age: "36", active: true };
const nestedPayload = {
  id: 42,
  name: "Ada Lovelace",
  email: "ada@example.com",
  tags: ["math", "computing", "ts"],
  address: { city: "London", zip: "SW1A 1AA", country: "UK" },
};
const arr10 = Array.from({ length: 10 }, (_, i) => i);
const arr100 = Array.from({ length: 100 }, (_, i) => i);
const tupleValid = ["ts-guard", 42, true];
const record10 = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`k${i}`, i]));
const map10 = new Map(Array.from({ length: 10 }, (_, i) => [`k${i}`, i]));
const set10 = new Set(Array.from({ length: 10 }, (_, i) => i));
const intersectionValid = { name: "Ada", age: 36, role: "admin", active: true };
const validEmail = "user.name+tag@sub.example.com";
const invalidEmail = "not-an-email..here@";
const validUuid = "550e8400-e29b-41d4-a716-446655440000";
const invalidUuid = "550e8400-e29b-01d4-0716-446655440000";
const validHex = "#1a2b3c";
const validUrl = new URL("https://example.com/path?a=1");
const validUrlStr = "https://example.com/path?a=1";
const validDate = new Date("2025-01-01T00:00:00.000Z");
const validRegExp = /^[a-z]+$/i;
const validError = new Error("boom");
const validBuffer = Buffer.from("ts-guard");
const validEmitter = new EventEmitter();
const validStream = new Readable({ read() {} });

// Prime memoized caches before benchmarking hits.
memoizedNestedGuard(nestedPayload);
memoizedEmailGuard(validEmail);

const suites = [
  {
    name: "Primitives",
    tasks: [
      ["isString()", () => strGuard("hello")],
      ["isString(constraints)", () => strConstrainedGuard("hello")],
      ["isNumber()", () => numGuard(42)],
      ["isNumber(constraints)", () => numConstrainedGuard(42)],
      ["isBoolean()", () => boolGuard(true)],
      ["isNull()", () => nullGuard(null)],
      ["isBigInt(constraints)", () => bigIntGuard(42n)],
    ],
  },
  {
    name: "Objects & Collections",
    tasks: [
      ["handwritten flat user (baseline)", () => handwrittenFlatUser(flatUserValid)],
      ["isObject flat + optional (valid)", () => flatUserGuard(flatUserValid)],
      ["isObject flat + optional (early exit)", () => flatUserGuard(flatUserInvalid)],
      ["isObject nested payload", () => nestedPayloadGuard(nestedPayload)],
      ["isArrayOf(isNumber()) x10", () => numArrGuard(arr10)],
      ["isArrayOf(isNumber()) x100", () => numArrGuard(arr100)],
      ["isArrayOf(isNumber(), { unique }) x100", () => uniqueNumArrGuard(arr100)],
      ["isTuple [string, number, boolean]", () => tupleGuard(tupleValid)],
      ["isRecord(isNumber()) x10", () => recordGuard(record10)],
      ["isMap(isString(), isNumber()) x10", () => mapGuard(map10)],
      ["isSet(isNumber()) x10", () => setGuard(set10)],
    ],
  },
  {
    name: "Composition & Enums",
    tasks: [
      ["isUnion hit first", () => unionGuard("hello")],
      ["isUnion hit last", () => unionGuard(true)],
      ["isUnion miss", () => unionGuard(null)],
      ["isIntersection (2 objects)", () => intersectionGuard(intersectionValid)],
      ["isEnum (as const object)", () => enumGuard("ARCHIVED")],
      ["isOneOf (4 primitives)", () => oneOfGuard("guest")],
    ],
  },
  {
    name: "Formats & Built-ins",
    tasks: [
      ["isEmail() valid", () => emailGuard(validEmail)],
      ["isEmail() invalid", () => emailGuard(invalidEmail)],
      ["isUUID({ version: 4 }) valid", () => uuidGuard(validUuid)],
      ["isUUID({ version: 4 }) invalid", () => uuidGuard(invalidUuid)],
      ["isHexColor() valid", () => hexGuard(validHex)],
      ["isURL({ protocols: ['https'] })", () => urlGuard(validUrl)],
      ["isURLString({ protocols: ['https'] })", () => urlStringGuard(validUrlStr)],
      ["isDate()", () => dateGuard(validDate)],
      ["isRegExp()", () => regExpGuard(validRegExp)],
      ["isError()", () => errorGuard(validError)],
    ],
  },
  {
    name: "Memoization",
    tasks: [
      ["nested payload (unmemoized)", () => nestedPayloadGuard(nestedPayload)],
      ["nested payload (memoize WeakMap hit)", () => memoizedNestedGuard(nestedPayload)],
      ["isEmail() (unmemoized)", () => emailGuard(validEmail)],
      ["isEmail() (memoize LRU hit)", () => memoizedEmailGuard(validEmail)],
    ],
  },
  {
    name: "Node.js Guards",
    tasks: [
      ["isBuffer()", () => bufferGuard(validBuffer)],
      ["isEventEmitter()", () => emitterGuard(validEmitter)],
      ["isStream()", () => streamGuard(validStream)],
    ],
  },
];

function formatNumber(value, decimals = 0) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatTable(suiteName, rows) {
  const nameWidth = Math.max("Task".length, ...rows.map((r) => r.name.length));
  const lines = [
    `\n${suiteName}`,
    `${"Task".padEnd(nameWidth)}  ${"ops/sec".padStart(14)}  ${"avg (ns)".padStart(10)}  ${"p99 (ns)".padStart(10)}  ${"±RME".padStart(8)}`,
    `${"-".repeat(nameWidth)}  ${"-".repeat(14)}  ${"-".repeat(10)}  ${"-".repeat(10)}  ${"-".repeat(8)}`,
  ];

  for (const row of rows) {
    lines.push(
      `${row.name.padEnd(nameWidth)}  ${formatNumber(row.opsPerSec).padStart(14)}  ${formatNumber(row.avgNs, 1).padStart(10)}  ${formatNumber(row.p99Ns, 1).padStart(10)}  ${`${row.rme.toFixed(2)}%`.padStart(8)}`,
    );
  }

  return lines.join("\n");
}

async function main() {
  const { filter, json, time } = parseArgs(process.argv.slice(2));
  const jsonSuites = [];

  if (!json) {
    console.log(`ts-guard benchmarks (Node ${process.version}, ${time}ms/task)`);
  }

  for (const suite of suites) {
    const suiteMatches = filter === "" || suite.name.toLowerCase().includes(filter);
    const matchingTasks = suiteMatches
      ? suite.tasks
      : suite.tasks.filter(([name]) => name.toLowerCase().includes(filter));

    if (matchingTasks.length === 0) {
      continue;
    }

    const bench = new Bench({
      name: suite.name,
      time,
      warmup: true,
      warmupTime: Math.min(50, time),
    });

    for (const [name, fn] of matchingTasks) {
      bench.add(name, fn);
    }

    await bench.run();

    const rows = bench.tasks.map((task) => {
      const result = task.result;
      if (result.state !== "completed") {
        throw new Error(`Benchmark task "${task.name}" did not complete (state: ${result.state})`);
      }

      return {
        name: task.name,
        opsPerSec: result.throughput.mean,
        avgNs: result.latency.mean * 1e6,
        p99Ns: result.latency.p99 * 1e6,
        rme: result.latency.rme,
        samples: result.latency.samplesCount,
      };
    });

    if (json) {
      jsonSuites.push({ name: suite.name, tasks: rows });
    } else {
      console.log(formatTable(suite.name, rows));
    }
  }

  if (json) {
    console.log(
      JSON.stringify(
        {
          node: process.version,
          timeMs: time,
          suites: jsonSuites,
        },
        null,
        2,
      ),
    );
  }
}

await main();
