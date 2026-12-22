# Security Specification — Anshaal Naturals Orders & Admin Panel

## 1. Data Invariants
1. Full customer PII (`customerName`, `phone`, `email`, `address`, `postalCode`) lives ONLY in `/orders/{orderId}` and is never exposed in `/orderTracking/{orderId}`.
2. `/orders/{orderId}` can only be read (`get`/`list`), updated, or deleted by a verified store admin (`arhconstructionbuilders@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`), or read by the authenticated buyer whose `uid == resource.data.ownerUid`.
3. Creating `/orders/{orderId}` MUST start at `statusStep == 0` (`Order Confirmed`), enforce server timestamps (`createdAt == request.time`, `updatedAt == request.time`), strictly allowlist keys (`hasAll` + `hasOnly`), bound all string and array sizes, and validate `ownerUid == request.auth.uid` when signed in (or `''` for guest checkout).
4. Creating `/orderTracking/{orderId}` MUST occur atomically alongside `/orders/{orderId}` (`existsAfter` check) and start at `statusStep == 0`.
5. Updating fulfillment status (`statusStep`, `courier`, `trackingCode`, `updatedAt`) is strictly restricted to verified admins, with immutable `orderId`, `createdAt`, `ownerUid`, and order totals/items.
6. Only verified admins can manage `/admins/{uid}`.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated PII Read**: Unauthenticated `getDoc('/orders/AN-2026-1234')` -> DENIED.
2. **Non-Admin Order List**: Signed-in non-admin `getDocs(collection('orders'))` without matching `ownerUid` -> DENIED.
3. **Spoofed Admin Email (Unverified)**: User with `email == 'arhconstructionbuilders@gmail.com'` and `email_verified == false` calling `updateDoc('/orders/AN-2026-1234')` -> DENIED.
4. **Shadow Field Injection on Create**: Creating `/orders/AN-2026-9999` with extra key `"isAdmin": true` -> DENIED (`hasOnly`).
5. **Status Skipping on Create**: Guest creating `/orders/AN-2026-9998` with `"statusStep": 3` (Delivered) -> DENIED.
6. **Client Timestamp Forgery**: Creating `/orders/AN-2026-9997` with backdated `createdAt` (`!= request.time`) -> DENIED.
7. **ID Poisoning**: Creating `/orders/bad id$with spaces!` -> DENIED (`isValidId`).
8. **Buyer Status Escalation**: Authenticated buyer updating their own order's `statusStep` -> DENIED (admin-only update).
9. **Orphan Tracking Record**: Creating `/orderTracking/AN-2026-8888` without matching `/orders/AN-2026-8888` in the same batch -> DENIED (`existsAfter`).
10. **PII Leak in Public Tracking**: Creating `/orderTracking/AN-2026-7777` with extra field `"phone": "+92300..."` -> DENIED (`hasOnly`).
11. **Value Poisoning on Update**: Admin updating `statusStep: "delivered"` (string instead of int `0..3`) -> DENIED (`isValidOrder`).
12. **Self-Assigned Admin**: Non-admin calling `setDoc('/admins/{ownUid}', ...)` -> DENIED.
