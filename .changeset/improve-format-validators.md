---
"@frauschert/ts-guard": minor
---

Improve format validators: harden `isEmail` with linear-time RFC-aligned checks and 254-char/64-char limits, tighten `isUUID` to RFC 4122/9562 version and variant nibbles with optional `UUIDConstraints` (`version`, `allowNil`, `allowMax`), support 4-digit `#RGBA` in `isHexColor`, add `URLConstraints` (`protocols`) to `isURL`, and add the companion `isURLString` guard.
