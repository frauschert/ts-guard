import { isSemVer } from "./isSemVer";

describe("isSemVer", () => {
  const guard = isSemVer();

  it("should accept valid SemVer 2.0.0 strings", () => {
    const valid = [
      "0.0.4",
      "1.2.3",
      "10.20.30",
      "1.1.2-prerelease+meta",
      "1.1.2+meta",
      "1.1.2+meta-valid",
      "1.0.0-alpha",
      "1.0.0-beta",
      "1.0.0-alpha.beta",
      "1.0.0-alpha.1",
      "1.0.0-0.3.7",
      "1.0.0-x.7.z.92",
      "1.0.0-0a.01a",
      "1.0.0+001",
      "2.0.0-rc.1+build.123",
      "1.0.0-beta+exp.sha.5114f85",
      "1.0.0-alpha-1",
    ];

    for (const v of valid) {
      expect({ v, ok: guard(v) }).toEqual({ v, ok: true });
    }
  });

  it("should reject invalid SemVer 2.0.0 strings and non-strings", () => {
    const invalid = [
      "1",
      "1.2",
      "1.2.3-0123",
      "1.2.3-0123.0123",
      "1.1.2+.123",
      "+invalid",
      "-invalid",
      "01.1.1",
      "1.01.1",
      "1.1.01",
      "v1.2.3",
      "1.2.3.DEV",
      "1.2.3-",
      "1.2.3+",
      "1.2.3+a+b",
      "1.2.3-alpha..1",
      "1.2.3+build..1",
      "1.2.3 ",
      "",
    ];

    for (const v of invalid) {
      expect({ v, ok: guard(v) }).toEqual({ v, ok: false });
    }

    expect(guard(null)).toBe(false);
    expect(guard(123)).toBe(false);
  });
});
