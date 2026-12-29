---
"@frauschert/ts-guard": minor
---

Add dual ESM and CJS build output via `tsup` with conditional `exports`, preserve comments in emitted declarations (`removeComments: false`), and switch `isEventEmitter` and `isStream` to lazy, ESM-safe Node built-in loading with zero top-level side effects.
