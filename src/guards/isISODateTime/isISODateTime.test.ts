import { isISODateTime } from "./isISODateTime";

describe("isISODateTime", () => {
  const guard = isISODateTime();

  it("should accept valid ISO 8601 date-time strings with Z, fractional seconds, and offsets", () => {
    expect(guard("2025-01-15T12:30:45Z")).toBe(true);
    expect(guard("2024-02-29T23:59:59.1Z")).toBe(true);
    expect(guard("2025-01-15T12:30:45.123456789Z")).toBe(true);
    expect(guard("2025-01-15T12:30:45+02:00")).toBe(true);
    expect(guard("2025-01-15T12:30:45-05:30")).toBe(true);
    expect(guard("2025-01-15T00:00:00+00:00")).toBe(true);
  });

  it("should reject invalid dates, times, offsets, separators, missing timezones, and non-strings", () => {
    expect(guard("2025-02-30T12:00:00Z")).toBe(false);
    expect(guard("2025-02-29T12:00:00Z")).toBe(false);
    expect(guard("2025-01-15T24:00:00Z")).toBe(false);
    expect(guard("2025-01-15T12:60:00Z")).toBe(false);
    expect(guard("2025-01-15T12:00:60Z")).toBe(false);
    expect(guard("2025-01-15T12:00:00+24:00")).toBe(false);
    expect(guard("2025-01-15T12:00:00+02:60")).toBe(false);
    expect(guard("2025-01-15T12:00:00")).toBe(false);
    expect(guard("2025-01-15 12:00:00Z")).toBe(false);
    expect(guard("2025-01-15t12:00:00z")).toBe(false);
    expect(guard("2025-01-15")).toBe(false);
    expect(guard("2025-01-15T12:00:00.1234567890Z")).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(null)).toBe(false);
  });

  it("should respect requireTimezone and allowOffset constraints", () => {
    const naiveAllowed = isISODateTime({ requireTimezone: false });
    expect(naiveAllowed("2025-01-15T12:30:45")).toBe(true);
    expect(naiveAllowed("2025-01-15T12:30:45Z")).toBe(true);
    expect(naiveAllowed("2025-01-15T12:30:45+01:00")).toBe(true);

    const utcOnly = isISODateTime({ allowOffset: false });
    expect(utcOnly("2025-01-15T12:30:45Z")).toBe(true);
    expect(utcOnly("2025-01-15T12:30:45+01:00")).toBe(false);
    expect(utcOnly("2025-01-15T12:30:45")).toBe(false);

    expect(isISODateTime({})).toBe(guard);
  });
});
