# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Any unmatched path is denied read and write.
2. **Identity Integrity**: A user creating a `users/{userId}` document can only create their own UID, must start with `role: "CITIZEN"` and `status: "active"`, and cannot self-promote to admin.
3. **PII Isolation**: `users/{userId}` and `applications/{applicationId}` contain PII (`email`, `phone`) and are readable/listable ONLY by the resource owner or authorized administrative roles.
4. **Terminal State Locking**: Once an application reaches `approved` or `rejected`, the applicant cannot alter it; only authorized reviewers/admins can transition states.
5. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps on client writes must equal `request.time`, and `createdAt` / `applicantUid` / `uid` are immutable after creation.
6. **Immutable Audit Trail**: `auditLogs` can only be created by verified admins and can never be updated or deleted.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Promotion on Sign-up**: `users/u1` create with `role: "SUPER_ADMIN"`. Expected: `PERMISSION_DENIED`.
2. **Ghost Field Injection (Shadow Update)**: `users/u1` update adding `isVerifiedSuperUser: true`. Expected: `PERMISSION_DENIED`.
3. **Email Spoofing**: Request claiming admin email with `email_verified: false`. Expected: `PERMISSION_DENIED`.
4. **Cross-User PII Read**: Non-admin user `u2` reading `users/u1` or `applications/app1` owned by `u1`. Expected: `PERMISSION_DENIED`.
5. **Unbounded List Scraping**: Non-admin user running `list` on `applications` without filtering `applicantUid == request.auth.uid`. Expected: `PERMISSION_DENIED`.
6. **ID Poisoning**: Document ID exceeding 128 chars or containing spaces/slashes. Expected: `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Application create with backdated `createdAt`. Expected: `PERMISSION_DENIED`.
8. **State Shortcutting**: Citizen submitting application directly with `status: "approved"`. Expected: `PERMISSION_DENIED`.
9. **Terminal State Tampering**: Citizen editing an `approved` application back to `submitted`. Expected: `PERMISSION_DENIED`.
10. **Unauthorized Content Mutation**: Citizen trying to create or update `websiteSettings/global`, `projects/p1`, or `aiKnowledgeBase/k1`. Expected: `PERMISSION_DENIED`.
11. **Audit Log Erasure**: Even Super Admin attempting to `delete` or `update` `auditLogs/log1`. Expected: `PERMISSION_DENIED`.
12. **Resource Exhaustion (1MB Payload)**: Injecting >2000 char string into `summary` or `titleEn`. Expected: `PERMISSION_DENIED`.
