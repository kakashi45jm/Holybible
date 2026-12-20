# HOLY WORD Firestore Security Specification

## Data Invariants
1. User profiles (`/users/{userId}`) are owner-scoped (`request.auth.uid == userId`) or readable/moderated by the bootstrapped verified Admin (`request.auth.token.email == 'kakashi45jm@gmail.com' && request.auth.token.email_verified == true` or `/admins/{uid}`). Non-admins cannot list `/users`.
2. Privilege fields (`hasBlueBadge`, `banned`) cannot be self-assigned on profile creation (`hasBlueBadge != true && banned != true`) and can ONLY be modified on update by `isAdmin()`.
3. Banned users (`get(/databases/$(database)/documents/users/$(userId)).data.banned == true`) are blocked from creating or updating personal profile or subcollection writes.
4. Personal library subcollections (`bookmarks`, `highlights`, `notes`, `prayers`, `topics`) enforce `ownerId == userId == request.auth.uid`, strict key allowlists (`hasAll` + `hasOnly` + `affectedKeys().hasOnly(...)`), string/list bounds, and server-verified timestamps (`request.time`).
5. Path IDs are validated via `isValidUid` / `isValidId` (`<= 128` chars, safe characters only).

## Red Team Dirty-Dozen Audit Checks
1. **Unauthenticated read of `/users/{userId}`**: Rejected by `isOwner(userId) || isAdmin()`.
2. **Non-admin listing `/users` directory**: Rejected by `allow list: if isAdmin();`.
3. **Spoofed admin email with `email_verified: false`**: Rejected because `isAdmin()` mandates `request.auth.token.email_verified == true`.
4. **Self-granting Blue Badge (`hasBlueBadge: true`) on create or update**: Rejected on create by `data.hasBlueBadge == false` and on update by omitting `hasBlueBadge` from owner `affectedKeys().hasOnly(...)`.
5. **Self-unbanning (`banned: false`) by a banned user**: Rejected because `banned` is excluded from owner update keys and owner updates require `existing().banned != true`.
6. **Ghost field injection (`role: 'superadmin'`)**: Rejected by `data.keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.
7. **Oversized avatar payload (>180KB)**: Rejected by `data.avatarDataUrl.size() <= 180000`.
8. **Invalid `authProvider` enum (`authProvider: "hacked"`)**: Rejected by `in ['google', 'password']`.
9. **Spoofed `createdAt` or `updatedAt` timestamp**: Rejected by `== request.time` and `incoming().createdAt == existing().createdAt`.
10. **ID poisoning (1.5KB path variable)**: Rejected by `isValidUid` / `isValidId`.
11. **Unbounded topic passages list (>50 items)**: Rejected by `data.passages.size() <= 50`.
12. **Client-side deletion of user profile doc or admin roster**: Rejected by `allow delete: if false`.
