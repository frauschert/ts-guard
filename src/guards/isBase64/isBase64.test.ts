import { isBase64 } from "./isBase64";

describe("isBase64", () => {
  it("should validate standard padded base64 by default", () => {
    const guard = isBase64();

    expect(guard("")).toBe(true);
    expect(guard("YWJj")).toBe(true);
    expect(guard("YWI=")).toBe(true);
    expect(guard("YQ==")).toBe(true);
    expect(guard("a+b/cA==")).toBe(true);

    expect(guard("====")).toBe(false);
    expect(guard("A===")).toBe(false);
    expect(guard("YQ=A")).toBe(false);
    expect(guard("YWI")).toBe(false);
    expect(guard("A")).toBe(false);
    expect(guard("a-b_")).toBe(false);
    expect(guard("YQ==\n")).toBe(false);
    expect(guard("not base64!")).toBe(false);
    expect(guard(null)).toBe(false);
  });

  it("should support unpadded standard base64", () => {
    const guard = isBase64({ padding: false });

    expect(guard("")).toBe(true);
    expect(guard("YWJj")).toBe(true);
    expect(guard("YWI")).toBe(true);
    expect(guard("YQ")).toBe(true);
    expect(guard("a+b/")).toBe(true);

    expect(guard("YWI=")).toBe(false);
    expect(guard("A")).toBe(false);
    expect(guard("a-b_")).toBe(false);
  });

  it("should support URL-safe base64 (default unpadded and optional padded)", () => {
    const unpadded = isBase64({ urlSafe: true });
    expect(unpadded("")).toBe(true);
    expect(unpadded("a-b_cd")).toBe(true);
    expect(unpadded("a-b_")).toBe(true);
    expect(unpadded("a-b_c")).toBe(false);
    expect(unpadded("a+b/")).toBe(false);
    expect(unpadded("YWI=")).toBe(false);
    expect(unpadded("A")).toBe(false);

    const padded = isBase64({ urlSafe: true, padding: true });
    expect(padded("a-b_")).toBe(true);
    expect(padded("a-b=")).toBe(true);
    expect(padded("a-==")).toBe(true);
    expect(padded("a+b/")).toBe(false);
    expect(padded("YWI")).toBe(false);
    expect(padded("====")).toBe(false);
  });
});
