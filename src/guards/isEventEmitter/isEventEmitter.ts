import type { Guard } from "../types";
import { isNodeEnv, loadNodeBuiltin } from "../nodeEnv";

type EventEmitterCtor = new (...args: unknown[]) => NodeJS.EventEmitter;

let cachedEventEmitter: EventEmitterCtor | null | undefined;

function getEventEmitter(): EventEmitterCtor | undefined {
  if (cachedEventEmitter === undefined) {
    const eventsMod = loadNodeBuiltin<{ EventEmitter?: EventEmitterCtor }>("events");
    cachedEventEmitter = eventsMod?.EventEmitter ?? null;
  }
  return cachedEventEmitter ?? undefined;
}

export function isEventEmitter(): Guard<NodeJS.EventEmitter> {
  return (value: unknown): value is NodeJS.EventEmitter => {
    if (!isNodeEnv()) {
      return false;
    }
    const EventEmitter = getEventEmitter();
    return EventEmitter !== undefined && value instanceof EventEmitter;
  };
}
