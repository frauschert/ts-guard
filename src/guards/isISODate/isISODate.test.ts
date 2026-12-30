import { isISODate } from "./isISODate";

describe("isISODate", () => {
  const guard = isISODate();

  it("should accept valid ISO calendar dates including leap years", () => {
    expect(guard("2024-02-29")).toBe(true);
    expect(guard("2000-02-29")).toBe(true);
    expect(guard("2025-01-01")).toBe(true);
    expect(guard("2025-12-31")).toBe(true);
    expect(guard("2025-04-30")).toBe(true);
  });

  it("should reject invalid calendar dates, non-leap Feb 29, datetimes, and non-strings", () => {
    expect(guard("2025-02-29")).toBe(false);
    expect(guard("1900-02-29")).toBe(false);
    expect(guard("2025-02-30")).toBe(false);
    expect(guard("2025-04-31")).toBe(false);
    expect(guard("2025-00-10")).toBe(false);
    expect(guard("2025-13-01")).toBe(false);
    expect(guard("2025-01-00")).toBe(false);
    expect(guard("2025-1-1")).toBe(false);
    expect(guard("2025-01-01T00:00:00Z")).toBe(false);
    expect(guard("")).toBe(false);
    expect(guard(new Date())).toBe(false);
    expect(guard(null)).toBe(false);
  });
});
