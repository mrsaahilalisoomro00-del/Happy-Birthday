# Security Specification — Online Birthday Surprise Platform

## 1. Data Invariants
1. Every birthday surprise lives at `/surprises/{surpriseId}` with an unguessable ID (`10–64` characters, `^[a-zA-Z0-9_-]+$`).
2. `allow list` on `/surprises` is strictly restricted to verified signed-in creators (`resource.data.creatorUid == request.auth.uid`); unauthenticated visitors cannot enumerate or scrape surprises.
3. Single-document `get` on `/surprises/{surpriseId}` is permitted when `isValidSurpriseId(surpriseId)` holds so recipients without an account can open their shared link from any device.
4. `creatorUid` cannot be spoofed: unauthenticated creators must set `creatorUid == null` (or omit optional field when `null`), and signed-in creators must match `request.auth.uid` with `email_verified == true`.
5. `createdAt` must equal `request.time` on creation and is immutable forever.
6. Updates and deletes on `/surprises/{surpriseId}` are strictly restricted to the verified `creatorUid` owner.
7. Subcollection `/surprises/{surpriseId}/media/{mediaId}` can only be created atomically alongside the parent surprise (`getAfter(...).data.createdAt == request.time`) or by the verified `creatorUid` owner, preventing orphaned or tampered attachments.
8. Every string, integer range, enum, and media payload size is bounded in `firestore.rules` matching `firebase-blueprint.json` verbatim.

## 2. Adversarial Payloads Blocked
1. Blanket collection listing by an unauthenticated user (`list /surprises`) -> DENIED.
2. Blanket collection listing by a signed-in user without `where('creatorUid', '==', uid)` -> DENIED.
3. Spoofed `creatorUid` on create (`creatorUid: 'victim_uid'`) -> DENIED.
4. Shadow/ghost field injection (`isAdmin: true`, `verified: true`) -> DENIED via `keys().hasOnly(...)`.
5. Oversized `surpriseId` (500 chars) -> DENIED via `isValidSurpriseId()`.
6. Oversized `birthdayMessage` (> 2000 chars) -> DENIED.
7. Invalid `theme` or `backgroundColor` enum -> DENIED.
8. Client-backdated `createdAt` timestamp -> DENIED via `createdAt == request.time`.
9. Overwriting an existing `/surprises/{surpriseId}` document -> DENIED (`allow update` requires verified owner).
10. Attaching rogue media to an existing surprise created by someone else -> DENIED (`getAfter` timestamp & owner check).
11. Injecting oversized media `dataUrl` (> 550,000 chars) -> DENIED.
12. Deleting another user's surprise or media -> DENIED.
