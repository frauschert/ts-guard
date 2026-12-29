---
"@frauschert/ts-guard": patch
---

Switch `isOneOf()` to an O(1) `Set` lookup and snapshot input values at guard creation.
