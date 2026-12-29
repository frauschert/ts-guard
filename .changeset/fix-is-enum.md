---
"@frauschert/ts-guard": patch
---

Fix `isEnum` reverse-mapping detection for negative and floating-point numeric enums, switch value lookups to `Set`, and widen `EnumLike` to support `as const` objects.
