import vm from "vm";
import { isTypedArray } from "./isTypedArray";

describe("isTypedArray", () => {
  const guard = isTypedArray();

  it("should validate standard and cross-realm TypedArrays", () => {
    const valid: unknown[] = [
      new Int8Array(2),
      new Uint8Array(2),
      new Uint8ClampedArray(2),
      new Int16Array(2),
      new Uint16Array(2),
      new Int32Array(2),
      new Uint32Array(2),
      new Float32Array(2),
      new Float64Array(2),
      new BigInt64Array(2),
      new BigUint64Array(2),
      vm.runInNewContext("new Uint8Array(2)"),
      vm.runInNewContext("new Float64Array(2)"),
    ];

    for (const value of valid) {
      expect(guard(value)).toBe(true);
    }
  });

  it("should reject DataView, ArrayBuffer, plain arrays, and non-arrays", () => {
    const rejected: unknown[] = [
      new DataView(new ArrayBuffer(4)),
      vm.runInNewContext("new DataView(new ArrayBuffer(4))"),
      new ArrayBuffer(4),
      [],
      {},
      "bytes",
      42,
      null,
      undefined,
    ];

    for (const value of rejected) {
      expect(guard(value)).toBe(false);
    }
  });
});
