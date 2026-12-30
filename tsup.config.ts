import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "guards/primitive": "src/guards/primitive.ts",
    "guards/compound": "src/guards/compound.ts",
    "guards/node": "src/guards/node.ts",
    "guards/web": "src/guards/web.ts",
    debug: "src/debug/index.ts",
    standard: "src/standard/index.ts",
  },
  format: ["cjs", "esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  splitting: true,
  treeshake: true,
  outDir: "lib",
  target: "es2020",
});
