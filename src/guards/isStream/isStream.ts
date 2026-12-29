import type { Guard } from "../types";
import { isNodeEnv, loadNodeBuiltin } from "../nodeEnv";

type StreamCtor = new (...args: unknown[]) => NodeJS.ReadableStream | NodeJS.WritableStream;

let cachedStream: StreamCtor | null | undefined;

function getStream(): StreamCtor | undefined {
  if (cachedStream === undefined) {
    const streamMod = loadNodeBuiltin<{ Stream?: StreamCtor }>("stream");
    cachedStream = streamMod?.Stream ?? null;
  }
  return cachedStream ?? undefined;
}

export function isStream(): Guard<NodeJS.ReadableStream | NodeJS.WritableStream> {
  return (value: unknown): value is NodeJS.ReadableStream | NodeJS.WritableStream => {
    if (!isNodeEnv()) {
      return false;
    }
    const Stream = getStream();
    return Stream !== undefined && value instanceof Stream;
  };
}
