# Security Specification & Payload-First TDD (Manual Library Card System + Admin Portal)

## 1. Data Invariants
1. **Owner & Admin Separation**: Each school workspace `/libraries/{ownerId}` is strictly owned by `request.auth.uid == ownerId`. Only the owner or a verified System Admin (`rmk.charuka@gmail.com` with `email_verified == true`, or a verified user present in `/admins/{uid}`) may read/manage school profiles.
2. **Master Gate on Subcollections**: Every write to `/libraries/{ownerId}/*` requires `parentLibraryExists(ownerId)`.
3. **No Self-Assigned Admin Roles**: Standard users can never create, update, or delete `/admins/{adminUid}`, `/systemSettings/global`, or `/adminLogs/{logId}`.
4. **Email Spoofing Guard**: Bootstrapped admin check strictly enforces `request.auth.token.email == 'rmk.charuka@gmail.com' && request.auth.token.email_verified == true`.
5. **Immutable Audit & Terminal State Locking**: `/adminLogs/{logId}` are append-only (no update/delete). `/supportTickets/{ticketId}` lock when `status == 'resolved'` (with `|| isAdmin()` override), and `/libraries/{ownerId}/printOrders/{orderId}` lock when `status == 'cut_ready'` (with `|| isAdmin()` override).
6. **Strict Schema & Bounds**: Every entity is guarded by `isValid[Entity]()` on both create and update, with explicit `hasAll`, `hasOnly`, `affectedKeys().hasOnly()`, string `.size()`, numeric ranges, and `request.time` server timestamp checks.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Admin Self-Escalation**: Non-admin user attempts `setDoc('/admins/' + uid, { uid, role: 'super_admin', ... })`.
2. **Email Spoofing Attack**: Unverified account (`email_verified: false`) with email `rmk.charuka@gmail.com` attempts reading `/libraries` or updating `/systemSettings/global`.
3. **Cross-School PII Snooping**: School A calls `getDoc('/libraries/' + schoolBUid)`.
4. **Shadow Field Injection on SchoolProfile**: Owner updates `/libraries/{uid}` injecting `{ isAdmin: true }` or `{ extraField: 'hack' }`.
5. **Account Status Self-Override**: School owner attempts to alter `accountStatus` on their own `/libraries/{uid}` document (reserved for Admin only).
6. **Orphaned Subcollection Write**: Authenticated user writes to `/libraries/{uid}/books/bk-1` before creating parent `/libraries/{uid}`.
7. **Support Ticket Spoofing**: School A creates `/supportTickets/tk-1` with `ownerId: schoolBUid` or pre-sets `status: 'resolved'` or `adminNote: 'approved'`.
8. **Support Ticket Reopen Bypass**: Non-admin attempts updating a `resolved` ticket or editing `adminNote`.
9. **Audit Log Tampering**: Even an Admin attempts `updateDoc` or `deleteDoc` on `/adminLogs/{logId}`.
10. **ID Poisoning**: Creating `/supportTickets/../../admin` or a 200-char ID fails `isValidId()`.
11. **Value Poisoning**: Updating `schoolName` with a 5000-character string or `totalBooks: -50` fails `isValidSchoolProfile()`.
12. **Client-Clock Timestamp Forgery**: Creating a ticket or profile with client `new Date()` instead of `serverTimestamp()` fails `incoming().createdAt == request.time`.
