export function isNodeEnv(): boolean {
  return typeof process !== "undefined" && typeof process.versions?.node === "string";
}

export function loadNodeBuiltin<T>(moduleName: string): T | undefined {
  if (!isNodeEnv()) {
    return undefined;
  }

  const getBuiltinModule = (process as { getBuiltinModule?: (id: string) => unknown }).getBuiltinModule;
  if (typeof getBuiltinModule === "function") {
    try {
      const mod = getBuiltinModule(moduleName);
      if (mod !== undefined) {
        return mod as T;
      }
    } catch {
      // Fall through to CommonJS require fallback
    }
  }

  if (typeof require === "function") {
    try {
      const dynamicRequire = require;
      return dynamicRequire(moduleName) as T;
    } catch {
      return undefined;
    }
  }

  return undefined;
}
