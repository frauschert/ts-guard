import vm from "vm";
import {
  isAbortSignal,
  isArrayBuffer,
  isBlob,
  isFile,
  isFormData,
  isHeaders,
  isReadableStream,
  isRequest,
  isResponse,
} from "./web";

describe("web guards (@frauschert/ts-guard/web)", () => {
  it("should validate AbortSignal", () => {
    const guard = isAbortSignal();
    const controller = new AbortController();
    expect(guard(controller.signal)).toBe(true);
    expect(guard(controller)).toBe(false);
    expect(guard({})).toBe(false);
  });

  it("should validate ArrayBuffer including cross-realm instances and reject SharedArrayBuffer/views/spoofs", () => {
    const guard = isArrayBuffer();
    const crossRealm = vm.runInNewContext("new ArrayBuffer(8)");

    expect(guard(new ArrayBuffer(8))).toBe(true);
    expect(guard(crossRealm)).toBe(true);
    expect(guard(new SharedArrayBuffer(8))).toBe(false);
    expect(guard(new Uint8Array(8))).toBe(false);
    expect(guard(new DataView(new ArrayBuffer(8)))).toBe(false);
    expect(guard({ [Symbol.toStringTag]: "ArrayBuffer", byteLength: 8 })).toBe(false);
    expect(guard(null)).toBe(false);
  });

  it("should validate Blob and File (File is a Blob, Blob is not a File)", () => {
    const blobGuard = isBlob();
    const fileGuard = isFile();
    const blob = new Blob(["hello"], { type: "text/plain" });
    const file = new File(["hello"], "hello.txt", { type: "text/plain" });

    expect(blobGuard(blob)).toBe(true);
    expect(blobGuard(file)).toBe(true);
    expect(blobGuard("hello")).toBe(false);

    expect(fileGuard(file)).toBe(true);
    expect(fileGuard(blob)).toBe(false);
    expect(fileGuard({})).toBe(false);
  });

  it("should validate FormData, Headers, ReadableStream, Request, and Response", () => {
    expect(isFormData()(new FormData())).toBe(true);
    expect(isFormData()({})).toBe(false);

    expect(isHeaders()(new Headers())).toBe(true);
    expect(isHeaders()({})).toBe(false);

    expect(isReadableStream()(new ReadableStream())).toBe(true);
    expect(isReadableStream()({})).toBe(false);

    expect(isRequest()(new Request("https://example.com"))).toBe(true);
    expect(isRequest()({})).toBe(false);

    expect(isResponse()(new Response("ok"))).toBe(true);
    expect(isResponse()({})).toBe(false);
  });

  it("should return false without throwing when a global constructor is unavailable", () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, "FormData");
    const sample = new FormData();
    try {
      Object.defineProperty(globalThis, "FormData", {
        value: undefined,
        configurable: true,
        writable: true,
      });
      expect(isFormData()(sample)).toBe(false);
    } finally {
      if (descriptor) {
        Object.defineProperty(globalThis, "FormData", descriptor);
      }
    }
    expect(isFormData()(sample)).toBe(true);
  });
});
