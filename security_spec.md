# Security Specification — MEU GRAVE · Cloud Sync (Firestore)

## 1. Data Invariants
1. **Default-Deny Catch-All**: No collection or subcollection is accessible unless explicitly matched with owner-verified rules.
2. **Owner Isolation & Email Verification**: All user profiles (`/users/{userId}`), vocal attempts (`/users/{userId}/attempts/{attemptId}`), and Part A progress (`/users/{userId}/progress/{progressId}`) belong strictly to `userId == request.auth.uid` with `request.auth.token.email_verified == true`.
3. **Global Consistency (No Orphaned Subcollections)**: Creating any document in `/users/{userId}/attempts/{attemptId}` or `/users/{userId}/progress/{progressId}` requires `exists(/databases/$(database)/documents/users/$(userId))`.
4. **Immutable Ownership & Temporal Integrity**: `uid` and `createdAt` (server timestamp on `/users/{userId}`) are immutable after creation. Server-enforced timestamps (`createdAt`, `updatedAt`, `syncedAt`) must equal `request.time`.
5. **Terminal AI Analysis Lock**: Once an attempt reaches `evaluation.origin == 'Analisado por IA'`, client updates cannot downgrade or tamper with its evaluation score/result.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Read/Write**: Read or write `/users/u1/attempts/att1` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Write `/users/u1` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-User Read/List**: User `u2` queries `/users/u1/attempts` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Create**: User `u1` creates `/users/u1/attempts/att1` with `uid: "u2"` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: User `u1` creates `/users/u1` with extra `isAdmin: true` -> `PERMISSION_DENIED`.
6. **ID Poisoning / Oversized Document ID**: User `u1` writes `/users/u1/attempts/bad.id$123` or 200-char ID -> `PERMISSION_DENIED`.
7. **Orphaned Attempt Write**: User `u1` writes `/users/u1/attempts/att1` before `/users/u1` exists -> `PERMISSION_DENIED`.
8. **Invalid Enum (`part`)**: User `u1` creates attempt with `part: "Z"` -> `PERMISSION_DENIED`.
9. **Score Out-of-Range Poisoning**: User `u1` creates attempt with `evaluation.overallScore: 99` -> `PERMISSION_DENIED`.
10. **Forged Server Timestamp**: User `u1` sets `syncedAt` to a past timestamp instead of `request.time` -> `PERMISSION_DENIED`.
11. **Terminal State Downgrade**: User `u1` updates an attempt whose `existing().evaluation.origin == 'Analisado por IA'` -> `PERMISSION_DENIED`.
12. **Immutable UID Mutation on Update**: User `u1` updates attempt altering `uid` or `exerciseId` -> `PERMISSION_DENIED`.
