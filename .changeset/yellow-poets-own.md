---
"@frauschert/ts-guard": minor
---

Rejects arrays and built-ins (Date, Map, Set, RegExp, Error, Promise, URL, Buffer, Uint8Array, etc.) even for empty shape isObject({}) via Object.prototype.toString.call(x) === "[object Object]".
