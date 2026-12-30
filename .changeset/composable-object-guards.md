---
"@frauschert/ts-guard": minor
---

Add composable `ObjectGuard` shapes: `isObject` and `isStrictObject` now return `ObjectGuard<T>` exposing a frozen defensive `.shape` snapshot and `.strict` flag. Updated `isObject`, `isStrictObject`, `isPick`, `isOmit`, and `isPartial` to accept either raw `PropertyGuards` or an `ObjectGuard` (preserving strictness), and added `extendObject`, `mergeObjects`, `isObjectGuard`, and types `ObjectGuard`, `ObjectShapeSource`, `MergeShapes`, and `PartialShape`.
