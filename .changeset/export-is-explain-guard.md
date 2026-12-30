---
"@frauschert/ts-guard": minor
---

Export `isExplainGuard` (and `ExplainGuardPredicate`) from `@frauschert/ts-guard/debug` to check whether a value is an `ExplainGuard`, preserving `T` when narrowing a `Guard<T>` to `ExplainGuard<T>`. Reused internally by `parse`, `safeParse`, `parseJSON`, `assertGuard`, `createAssert`, and `toStandardSchema` without coupling core or standard bundles to the debug module.
