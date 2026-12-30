import { isIP, isIPv4, isIPv6 } from "./isIP";

describe("isIP / isIPv4 / isIPv6", () => {
  describe("isIPv4", () => {
    const guard = isIPv4();

    it("should accept valid IPv4 addresses", () => {
      expect(guard("0.0.0.0")).toBe(true);
      expect(guard("127.0.0.1")).toBe(true);
      expect(guard("192.168.1.1")).toBe(true);
      expect(guard("255.255.255.255")).toBe(true);
    });

    it("should reject invalid IPv4 addresses and non-strings", () => {
      expect(guard("256.0.0.1")).toBe(false);
      expect(guard("01.0.0.1")).toBe(false);
      expect(guard("192.168.01.1")).toBe(false);
      expect(guard("1.2.3")).toBe(false);
      expect(guard("1.2.3.4.5")).toBe(false);
      expect(guard("1.2.3.4 ")).toBe(false);
      expect(guard("a.b.c.d")).toBe(false);
      expect(guard("-1.0.0.0")).toBe(false);
      expect(guard("::1")).toBe(false);
      expect(guard(null)).toBe(false);
    });
  });

  describe("isIPv6", () => {
    const guard = isIPv6();

    it("should accept valid full, compressed, and IPv4-embedded IPv6 addresses", () => {
      expect(guard("::")).toBe(true);
      expect(guard("::1")).toBe(true);
      expect(guard("fe80::")).toBe(true);
      expect(guard("2001:0db8:85a3:0000:0000:8a2e:0370:7334")).toBe(true);
      expect(guard("2001:db8::8a2e:370:7334")).toBe(true);
      expect(guard("::ffff:192.0.2.128")).toBe(true);
      expect(guard("64:ff9b::192.0.2.33")).toBe(true);
      expect(guard("0:0:0:0:0:ffff:192.0.2.128")).toBe(true);
    });

    it("should reject invalid IPv6 addresses", () => {
      expect(guard(":::")).toBe(false);
      expect(guard(":1")).toBe(false);
      expect(guard("1:")).toBe(false);
      expect(guard("2001::db8::1")).toBe(false);
      expect(guard("fe80::1%eth0")).toBe(false);
      expect(guard("1:2:3:4:5:6:7:8:9")).toBe(false);
      expect(guard("1:2:3:4:5:6:7:8::")).toBe(false);
      expect(guard("192.0.2.1::")).toBe(false);
      expect(guard("192.0.2.1::1")).toBe(false);
      expect(guard("::ffff:999.0.2.128")).toBe(false);
      expect(guard("2001:db8:::1")).toBe(false);
      expect(guard("12345::")).toBe(false);
      expect(guard("127.0.0.1")).toBe(false);
      expect(guard(" ::1")).toBe(false);
      expect(guard(42)).toBe(false);
    });
  });

  describe("isIP", () => {
    it("should accept both IPv4 and IPv6 by default and respect version constraint", () => {
      const anyIP = isIP();
      const v4 = isIP({ version: 4 });
      const v6 = isIP({ version: 6 });

      expect(anyIP("192.168.1.1")).toBe(true);
      expect(anyIP("::1")).toBe(true);
      expect(anyIP("not-an-ip")).toBe(false);

      expect(v4("192.168.1.1")).toBe(true);
      expect(v4("::1")).toBe(false);
      expect(v6("::1")).toBe(true);
      expect(v6("192.168.1.1")).toBe(false);
    });
  });
});
