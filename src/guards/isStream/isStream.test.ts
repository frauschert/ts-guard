import { Duplex, PassThrough, Readable, Stream, Transform, Writable } from "stream";
import { isStream } from "./isStream";

describe("isStream", () => {
  const isNodeEnv = typeof process !== "undefined" && process.versions != null && process.versions.node != null;

  it("should validate Readable and Writable stream instances and reject bare Stream", () => {
    if (!isNodeEnv) {
      const validator = isStream();
      expect(validator({})).toBe(false);
      return;
    }

    const validator = isStream();
    expect(validator(new Readable())).toBe(true);
    expect(validator(new Writable())).toBe(true);
    expect(validator(new Duplex())).toBe(true);
    expect(validator(new Transform())).toBe(true);
    expect(validator(new PassThrough())).toBe(true);
    expect(validator(new Stream())).toBe(false);
  });

  it("should return false in non-Node environments without throwing", () => {
    const readable = new Readable();
    const originalDescriptor = Object.getOwnPropertyDescriptor(process, "versions");

    Object.defineProperty(process, "versions", {
      value: {},
      configurable: true,
    });

    try {
      expect(isStream()(readable)).toBe(false);
    } finally {
      if (originalDescriptor) {
        Object.defineProperty(process, "versions", originalDescriptor);
      }
    }
  });

  it("should reject non-stream values", () => {
    const validator = isStream();
    expect(validator("string")).toBe(false);
    expect(validator(42)).toBe(false);
    expect(validator(true)).toBe(false);
    expect(validator(null)).toBe(false);
    expect(validator(undefined)).toBe(false);
    expect(validator({})).toBe(false);
    expect(validator([])).toBe(false);
    expect(validator(new Date())).toBe(false);
    expect(validator(Buffer.from("test"))).toBe(false);
  });
});
