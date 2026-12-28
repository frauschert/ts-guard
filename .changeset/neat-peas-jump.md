---
"@frauschert/ts-guard": patch
---

-feat: add memoization utility with LRU cache and tests
-Updated Intersection<T> in src/guards/isIntersection/isIntersection.ts to accept readonly Guard<unknown>[] and added as const tuple and type-inference tests in src/guards/isIntersection/isIntersection.test.ts