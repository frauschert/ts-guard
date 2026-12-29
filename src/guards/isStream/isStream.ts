import type { Guard } from "../types";
import { isNodeEnv, loadNodeBuiltin } from "../nodeEnv";

type StreamCtor = new (...args: unknown[]) => NodeJS.ReadableStream | NodeJS.WritableStream;

interface CachedStreams {
  Readable?: StreamCtor;
  Writable?: StreamCtor;
}

let cachedStreams: CachedStreams | undefined;

function getStreams(): CachedStreams {
  if (cachedStreams === undefined) {
    const streamMod = loadNodeBuiltin<{ Readable?: StreamCtor; Writable?: StreamCtor }>("stream");
    cachedStreams = {
      Readable: streamMod?.Readable,
      Writable: streamMod?.Writable,
    };
  }
  return cachedStreams;
}

export function isStream(): Guard<NodeJS.ReadableStream | NodeJS.WritableStream> {
  return (value: unknown): value is NodeJS.ReadableStream | NodeJS.WritableStream => {
    if (!isNodeEnv()) {
      return false;
    }
    const { Readable, Writable } = getStreams();
    return (
      (Readable !== undefined && value instanceof Readable) || (Writable !== undefined && value instanceof Writable)
    );
  };
}
