import { isBuffer } from "./isBuffer";

describe("isBuffer", () => {
  describe("in Node environment", () => {
    it("should validate Buffer objects", () => {
      const guard = isBuffer();
      expect(guard(Buffer.from("test"))).toBe(true);
      expect(guard(Buffer.alloc(10))).toBe(true);
      expect(guard(Buffer.from([1, 2, 3]))).toBe(true);
    });

    it("should return false for non-Buffer values", () => {
      const guard = isBuffer();
      expect(guard(new Uint8Array([1, 2, 3]))).toBe(false);
      expect(guard("buffer")).toBe(false);
      expect(guard(42)).toBe(false);
      expect(guard(null)).toBe(false);
      expect(guard(undefined)).toBe(false);
      expect(guard({})).toBe(false);
      expect(guard([])).toBe(false);
    });
  });

  describe("in non-Node environment", () => {
    it("should return false even for real Buffer instances", () => {
      const realBuffer = Buffer.from("test");
      const originalDescriptor = Object.getOwnPropertyDescriptor(process, "versions");

      Object.defineProperty(process, "versions", {
        value: {},
        configurable: true,
      });

      try {
        const guard = isBuffer();
        expect(guard(realBuffer)).toBe(false);
        expect(guard(new Uint8Array([1, 2, 3]))).toBe(false);
        expect(guard("buffer")).toBe(false);
        expect(guard({})).toBe(false);
        expect(guard(null)).toBe(false);
      } finally {
        if (originalDescriptor) {
          Object.defineProperty(process, "versions", originalDescriptor);
        }
      }
    });
  });
});
