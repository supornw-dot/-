# Security Specification: Faculty Disbursement Collection System

## 1. Data Invariants
1. **Identity Integrity**: Every `UserProfile` document under `/users/{userId}` must have `uid == userId == request.auth.uid` on creation, and `role` cannot be self-escalated to `'finance'` by a non-admin.
2. **PII Isolation**: `/users/{userId}` stores `email` and is readable/listable strictly by the owner (`request.auth.uid == userId`) or verified `isAdmin()`.
3. **Claim Ownership & Immutability**: Every `DisbursementClaim` under `/disbursements/{disbursementId}` must have `ownerId == request.auth.uid` on create, `id == disbursementId`, and `ownerId` and `createdAt` are immutable on update.
4. **Temporal Integrity**: `createdAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on both create and update.
5. **Terminal State & Review Locking**: Once a claim is `submitted`, `verified`, or `recorded`, the submitter (`ownerId`) cannot alter financial figures, documents, or `financeNote`. Only `isAdmin()` can transition claims across `verified`, `recorded`, or `returned`, or edit `sapTCode` / `financeNote`.
6. **Strict Schema Enforcement**: Shadow/ghost fields are blocked on both create (`keys().hasAll(...) && keys().hasOnly(...)`) and update (`diff().affectedKeys().hasOnly(...)`). All string fields enforce explicit `.size()` bounds; all IDs match `^[a-zA-Z0-9_\-]+$`.
7. **Verified Email Mandate**: Standard write operations require `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Claim Create**: `ownerId: "victim_uid"` while `request.auth.uid == "attacker_uid"` -> `PERMISSION_DENIED`.
2. **Self-Assigned Admin Role on User Create**: `/users/attacker_uid` with `role: "finance"` -> `PERMISSION_DENIED`.
3. **Role Escalation on User Update**: Updating `/users/attacker_uid` `affectedKeys: ["role"]` to `"finance"` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Claim Create**: Adding `isApprovedByDean: true` to `/disbursements/{id}` -> `PERMISSION_DENIED`.
5. **Shadow Update Injection on Claim Update**: Adding `ghostField: 123` to update payload -> `PERMISSION_DENIED`.
6. **Email Spoofing Without Verification**: `request.auth.token.email == "suporn.w@chula.ac.th"` with `email_verified: false` -> `PERMISSION_DENIED`.
7. **PII Blanket Read / List**: Non-admin user attempting `get` or `list` on `/users/{otherUserId}` -> `PERMISSION_DENIED`.
8. **Unscoped Query / List Scraping**: Non-admin attempting `list` on `/disbursements` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
9. **Resource Exhaustion / ID Poisoning**: Document ID > 128 chars or containing `/` / `$` -> `PERMISSION_DENIED`.
10. **Value Poisoning on Update**: Updating `requestedAmount` to a string or negative number, or `notes` > 500 chars -> `PERMISSION_DENIED`.
11. **Terminal State Tampering**: Owner attempting to edit a claim whose `status == "recorded"` or `"verified"` -> `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Sending `createdAt` or `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
