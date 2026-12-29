import { isUUID } from "./isUUID";

describe("isUUID", () => {
  const guard = isUUID();

  it("should validate valid RFC 4122/9562 UUIDs", () => {
    expect(guard("123e4567-e89b-12d3-a456-426614174000")).toBe(true); // v1
    expect(guard("550e8400-e29b-41d4-a716-446655440000")).toBe(true); // v4
    expect(guard("018f4b2c-1a2b-7c3d-8e4f-5a6b7c8d9e0f")).toBe(true); // v7
    expect(guard("550E8400-E29B-41D4-A716-446655440000")).toBe(true); // uppercase
  });

  it("should reject invalid version and variant nibbles by default", () => {
    expect(guard("550e8400-e29b-01d4-a716-446655440000")).toBe(false); // version 0
    expect(guard("550e8400-e29b-91d4-a716-446655440000")).toBe(false); // version 9
    expect(guard("550e8400-e29b-f1d4-a716-446655440000")).toBe(false); // version f
    expect(guard("550e8400-e29b-41d4-0716-446655440000")).toBe(false); // variant 0
    expect(guard("550e8400-e29b-41d4-7716-446655440000")).toBe(false); // variant 7
    expect(guard("550e8400-e29b-41d4-c716-446655440000")).toBe(false); // variant c
    expect(guard("550e8400-e29b-41d4-f716-446655440000")).toBe(false); // variant f
    expect(guard("00000000-0000-0000-0000-000000000000")).toBe(false); // nil
    expect(guard("ffffffff-ffff-ffff-ffff-ffffffffffff")).toBe(false); // max
  });

  it("should support version, allowNil, and allowMax constraints", () => {
    const v4 = isUUID({ version: 4 });
    expect(v4("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(v4("123e4567-e89b-12d3-a456-426614174000")).toBe(false); // v1

    const withNil = isUUID({ version: 4, allowNil: true });
    expect(withNil("00000000-0000-0000-0000-000000000000")).toBe(true);
    expect(withNil("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(withNil("123e4567-e89b-12d3-a456-426614174000")).toBe(false);

    const withMax = isUUID({ allowMax: true });
    expect(withMax("ffffffff-ffff-ffff-ffff-ffffffffffff")).toBe(true);
    expect(withMax("FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF")).toBe(true);
    expect(withMax("00000000-0000-0000-0000-000000000000")).toBe(false);
  });

  it("should reject malformed UUID strings", () => {
    expect(guard("123e4567-e89b-12d3-a456")).toBe(false); // too short
    expect(guard("123e4567-e89b-12d3-a456-426614174000-extra")).toBe(false); // too long
    expect(guard("123e4567-e89b-12d3-a456-42661417400g")).toBe(false); // invalid char
    expect(guard("123e4567e89b12d3a456426614174000")).toBe(false); // no dashes
    expect(guard("")).toBe(false);
    expect(guard("not-a-uuid")).toBe(false);
  });

  it("should reject non-string values", () => {
    expect(guard(42)).toBe(false);
    expect(guard(true)).toBe(false);
    expect(guard(null)).toBe(false);
    expect(guard(undefined)).toBe(false);
    expect(guard({})).toBe(false);
    expect(guard([])).toBe(false);
  });
});
