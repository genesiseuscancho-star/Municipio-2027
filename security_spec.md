# Security Specification — Municipio Escolar Colegio Fe y Alegría 32

## 1. Data Invariants
1. Institutional content (`news`, `activities`, `members`, `projects`, `gallery`, `polls`, `settings`) is publicly readable for students and families, and writable ONLY by verified authorized Municipio Escolar admins (`isAdmin()`).
2. Student PII (`studentName`, `gradeSection`) inside `suggestions` and `inquiries` is strictly private: any visitor can create a record with initial status `'recibido'` and empty `adminResponse`, and ONLY verified admins can read, list, update, or delete those records.
3. Proposal and inquiry tracking (`proposalTracking/{trackingCode}`) stores zero PII and disallows public `list` queries; students may only `get` a specific tracking document if they possess the random tracking code, and initial creation requires atomic creation alongside a `suggestions` or `inquiries` record (`status == 'recibido'`, `publicNote == ''`).
4. Poll voting (`pollVotes/{voteId}`) enforces parent poll existence (`exists(/databases/$(database)/documents/polls/$(incoming().pollId))`), deterministic ID format (`isValidId(voteId)`), bounded `optionIndex`, and prevents updates or deletes by non-admins.
5. Admin privilege escalation is blocked: `request.auth.token.email_verified == true` is mandatory for all admin checks, and `authorizedAdmins` is readable/writable only by existing verified admins.
6. All string fields enforce explicit `.size()` bounds and all timestamps on create/update enforce `== request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: Auth token has `email: "genesiseuscate@gmail.com"` with `email_verified: false` attempting to create `news` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on News**: Admin or user sends `{ ...validNews, isAdminOverride: true }` -> `PERMISSION_DENIED`.
3. **Public PII Scraping on Suggestions**: Unauthenticated or non-admin user calls `list` or `get` on `/suggestions` -> `PERMISSION_DENIED`.
4. **Public PII Scraping on Inquiries**: Unauthenticated or non-admin user calls `list` or `get` on `/inquiries` -> `PERMISSION_DENIED`.
5. **Public Enumeration of Proposal Tracking**: Unauthenticated user calls `list` on `/proposalTracking` -> `PERMISSION_DENIED`.
6. **Pre-approved Suggestion Status Forgery**: Student creates a suggestion with `status: "completado"` or non-empty `adminResponse` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Create or update payload sets `createdAt` or `updatedAt` to a client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Creating `/news/` with a 300-character or invalid-character ID (`bad$id`) -> `PERMISSION_DENIED`.
9. **Resource Exhaustion (1MB String)**: Creating a suggestion with `description` > 2000 characters -> `PERMISSION_DENIED`.
10. **Orphan Poll Vote**: Creating a `pollVotes` document referencing a non-existent `pollId` -> `PERMISSION_DENIED`.
11. **Out-of-Bounds Poll Option**: Creating a `pollVotes` document with `optionIndex: 99` or `-1` -> `PERMISSION_DENIED`.
12. **Privilege Escalation on AuthorizedAdmins**: Non-admin authenticated user attempts to write their own email into `/authorizedAdmins` -> `PERMISSION_DENIED`.
