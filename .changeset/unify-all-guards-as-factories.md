---
"@frauschert/ts-guard": major
---

Unify all guards as factory functions (`isX()`). The following 12 guards were previously direct predicates and must now be invoked as factories (`isX()(value)` instead of `isX(value)`):

- `isNull`
- `isUndefined`
- `isArray`
- `isDate`
- `isDefined` (also tightened return type from `Guard<{}>` to `Guard<NonNullable<unknown>>`)
- `isEmail`
- `isError`
- `isFunction`
- `isHexColor`
- `isRegExp`
- `isURL`
- `isUUID`
