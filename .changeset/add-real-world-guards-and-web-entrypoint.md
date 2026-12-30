---
"@frauschert/ts-guard": minor
---

Add real-world guards, constraints, and the `@frauschert/ts-guard/web` entry point:

- Add `DateConstraints` (`{ min?, max? }`) to `isDate` (fails closed on invalid bounds).
- Add 2-argument `isRecord(keyGuard, valueGuard)` overload and `RecordType` helper (infers `Partial<Record<K, V>>` for finite key unions).
- Add `isNonEmptyArray` (`NonEmptyArray<T>`), `isIterable`, `isAsyncIterable`.
- Add linear-time format/network guards: `isISODate`, `isISODateTime` (`ISODateTimeConstraints`), `isIP` / `isIPv4` / `isIPv6` (`IPConstraints`), `isSemVer`, `isBase64` (`Base64Constraints`).
- Add `@frauschert/ts-guard/web` exporting `isAbortSignal`, `isArrayBuffer`, `isBlob`, `isFile`, `isFormData`, `isHeaders`, `isReadableStream`, `isRequest`, `isResponse`, and core types.
