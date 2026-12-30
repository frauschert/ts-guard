import type { AsyncGuard, Guard, TypeOf } from "./types";

export type { AsyncGuard, Guard, TypeOf };

const arrayBufferByteLengthGetter = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "byteLength")?.get;

const arrayBufferGuard: Guard<ArrayBuffer> = (value: unknown): value is ArrayBuffer => {
  if (value instanceof ArrayBuffer) {
    return true;
  }

  if (typeof value !== "object" || value === null || !arrayBufferByteLengthGetter) {
    return false;
  }

  try {
    arrayBufferByteLengthGetter.call(value);
    return true;
  } catch {
    return false;
  }
};

function createGlobalInstanceGuard<T>(globalName: string): Guard<T> {
  return (value: unknown): value is T => {
    const ctor = (globalThis as Record<string, unknown>)[globalName];
    return typeof ctor === "function" && value instanceof ctor;
  };
}

const abortSignalGuard = createGlobalInstanceGuard<AbortSignal>("AbortSignal");
const blobGuard = createGlobalInstanceGuard<Blob>("Blob");
const fileGuard = createGlobalInstanceGuard<File>("File");
const formDataGuard = createGlobalInstanceGuard<FormData>("FormData");
const headersGuard = createGlobalInstanceGuard<Headers>("Headers");
const readableStreamGuard = createGlobalInstanceGuard<ReadableStream<unknown>>("ReadableStream");
const requestGuard = createGlobalInstanceGuard<Request>("Request");
const responseGuard = createGlobalInstanceGuard<Response>("Response");

export function isAbortSignal(): Guard<AbortSignal> {
  return abortSignalGuard;
}

export function isArrayBuffer(): Guard<ArrayBuffer> {
  return arrayBufferGuard;
}

export function isBlob(): Guard<Blob> {
  return blobGuard;
}

export function isFile(): Guard<File> {
  return fileGuard;
}

export function isFormData(): Guard<FormData> {
  return formDataGuard;
}

export function isHeaders(): Guard<Headers> {
  return headersGuard;
}

export function isReadableStream(): Guard<ReadableStream<unknown>> {
  return readableStreamGuard;
}

export function isRequest(): Guard<Request> {
  return requestGuard;
}

export function isResponse(): Guard<Response> {
  return responseGuard;
}
