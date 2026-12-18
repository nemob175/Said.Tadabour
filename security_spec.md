# Security Specification — Athar & Tadabbur Firestore Rules

## 1. Data Invariants
1. **Global Safety Net**: All unmatched paths default to `allow read, write: if false;`.
2. **SiteStats Integrity (`/siteStats/global`)**: Only document ID `global` is allowed. Unauthenticated increments on `totalVisits`, `totalClicks`, and `totalReflections` can only increase each counter by `+1` per request and must supply `updatedAt == request.time`. Arbitrary overwrites or decrements are rejected unless `isAdmin()`.
3. **ItemMetric Integrity (`/itemMetrics/{metricId}`)**: `itemId` must match document ID (`metricId`) and `^[a-zA-Z0-9_\-]+$`. Initial creation requires `clickCount == 1`. Non-admin updates may only increment `clickCount` by `+1` and update `label` / `updatedAt == request.time`, preserving `itemId` and `category`.
4. **ListenerReflection Integrity (`/reflections/{reflectionId}`)**: `surahId` must match `^[a-zA-Z0-9_\-]+$`, `commentText` must be 8–1000 chars, `authorName` 1–80 chars, and `createdAt == request.time` on creation. Creation strictly forbids `hostReply` and `manualReply`. If `authorUid` is present, it must match `request.auth.uid`. Updates (including adding, editing, or deleting `manualReply` with `responder` in `['omar', 'salma', 'admin']`) and deletes are strictly restricted to verified `isAdmin()`.
5. **Admin & Extensible Modules (`/admins/{userId}`, `/appModules/{moduleId}`)**: Only verified admin (`said.anwer.said@gmail.com` with `email_verified == true` or explicit `/admins/{uid}` entry) can read/write admin records, delete reflections/metrics, or manage `/appModules`.

## 2. Dirty Dozen Adversarial Payloads
1. **SiteStats arbitrary inflation**: `{ totalVisits: 999999, totalClicks: 1, totalReflections: 0, updatedAt: serverTimestamp() }` on `global` update -> `PERMISSION_DENIED`.
2. **SiteStats shadow field**: `{ totalVisits: 2, totalClicks: 1, totalReflections: 0, isAdmin: true, updatedAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
3. **SiteStats wrong doc ID**: `setDoc(doc(db, 'siteStats', 'fake'), ...)` -> `PERMISSION_DENIED`.
4. **ItemMetric negative/inflated clickCount on create**: `{ itemId: 'ch1', category: 'chapter', label: 'x', clickCount: 500, updatedAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
5. **ItemMetric ID mismatch / path poisoning**: `doc(db, 'itemMetrics', 'a'.repeat(200))` or `itemId != metricId` -> `PERMISSION_DENIED`.
6. **Reflection spoofed authorUid**: `{ surahId: 'naziat', language: 'ar', authorName: 'A', lessonTag: 'T', commentText: 'Hello reflection', isPublished: true, authorUid: 'victim-uid', createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
7. **Reflection oversized commentText (>1000 chars)**: `commentText: 'x'.repeat(1500)` -> `PERMISSION_DENIED`.
8. **Reflection forged timestamp**: `createdAt: new Date(2020, 1, 1)` -> `PERMISSION_DENIED`.
9. **Reflection unauthorized edit or reply spoofing**: non-admin updating `commentText`, `isPublished`, `hostReply`, or `manualReply` -> `PERMISSION_DENIED`.
10. **Reflection unauthorized delete**: non-admin deleting `/reflections/{id}` -> `PERMISSION_DENIED`.
11. **Admin self-escalation**: unverified or non-admin writing `/admins/{uid}` -> `PERMISSION_DENIED`.
12. **AppModule unauthorized write**: non-admin creating/updating `/appModules/{id}` -> `PERMISSION_DENIED`.
