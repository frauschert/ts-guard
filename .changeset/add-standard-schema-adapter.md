---
"@frauschert/ts-guard": minor
---

Add zero-dependency Standard Schema v1 adapter entry point (`@frauschert/ts-guard/standard`) exporting `toStandardSchema`, `isStandardSchema`, and Standard Schema v1 TypeScript types. Supports both plain `Guard<T>` (with optional custom error message) and `ExplainGuard<T>` from `@frauschert/ts-guard/debug` for structured path-aware validation issues without bundling debug code at runtime.
