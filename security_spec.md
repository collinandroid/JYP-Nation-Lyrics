# Security Specification — SKZ Lyric Archive

## 1. Data Invariants
1. Only the bootstrapped verified admin (`collin.hc.mak@gmail.com` with `email_verified == true`) or UIDs present in `/admins/{uid}` have admin privileges.
2. Moderator privileges require presence in `/moderators/{uid}` or admin status.
3. Users can never self-assign `role: "admin"` or `role: "moderator"` or inflate their own `xp` / `weeklyXp` / `approvedEdits`.
4. PII (`email`) is strictly isolated in `/users_private/{uid}` and readable/writable only by the owner or an admin. Public `/users/{uid}` contains zero PII.
5. `edit_proposals` must be created with `status == "pending"`, `xpAwarded == 0`, and `authorUid == request.auth.uid`.
6. Once an `edit_proposal` reaches a terminal status (`approved` or `rejected`), only an admin can mutate it.
7. Song `locked` and `completed` flags may only be modified by moderators or admins.
8. View count updates by non-moderators must strictly increment `viewCount` by `+1` and only touch `viewCount` and `updatedAt`.
9. Every single-document ID path variable matches `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
10. Every timestamp (`createdAt`, `updatedAt`) is validated strictly against `request.time`.

## 2. Dirty Dozen Adversarial Payloads
1. **Self-Admin Escalation**: `users/u1` create/update with `{ role: "admin" }` by a regular user -> DENIED.
2. **Unverified Admin Email Spoof**: `admins/u2` write with `email: "collin.hc.mak@gmail.com", email_verified: false` -> DENIED.
3. **XP Self-Inflation**: `users/u1` update `{ xp: 999999, weeklyXp: 999999 }` by self -> DENIED.
4. **Cross-User PII Read**: `users_private/u2` read by `u1` -> DENIED.
5. **Shadow Field Injection**: `edit_proposals/p1` create with extra field `{ isVerified: true }` -> DENIED.
6. **Pre-Approved Proposal**: `edit_proposals/p2` create with `{ status: "approved", xpAwarded: 500 }` -> DENIED.
7. **Proposal Identity Spoof**: `edit_proposals/p3` create with `{ authorUid: "someoneElse" }` -> DENIED.
8. **Unauthorized Song Lock**: `song_overrides/s1` update `{ locked: true }` by regular user -> DENIED.
9. **View Count Jump**: `song_overrides/s1` update `{ viewCount: 999999 }` by regular user -> DENIED.
10. **Terminal Proposal Tampering**: `edit_proposals/approved1` update `{ summary: "hacked" }` by moderator/author -> DENIED.
11. **ID Poisoning**: `song_overrides/../../../etc/passwd` or 200-char ID -> DENIED.
12. **Client Timestamp Forgery**: `edit_proposals/p4` create with `{ createdAt: "2020-01-01T00:00:00Z" }` -> DENIED.
