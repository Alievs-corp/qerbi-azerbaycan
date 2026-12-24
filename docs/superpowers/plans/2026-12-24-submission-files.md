# Submission Files Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (native; the user does not want subagents). TDD per task.

**Goal:** Visitors attach videos, photos and documents to a submission; the admin views them privately.

**Architecture:** The browser starts a file, then PUTs it in 8 MB parts to route handlers that write to S3 multipart or local disk. The form posts the finished file ids; the server action attaches them to the submission.

**Tech Stack:** Next.js 16 route handlers, Prisma 7, @aws-sdk/client-s3, vitest.

**Spec:** docs/superpowers/specs/2026-12-24-submission-files-design.md

## Global Constraints
- 5 files; video 200 MB, others 20 MB; 25 starts/hour/IP; 24 h expiry; 20 GB unattached cap.
- Files are never reachable without an admin session. UI text in Azerbaijani. No new dependencies.

## Review Focus
- A part whose response was lost is retried: accepted once, file intact.
- A renamed file (.exe as .mp4) is refused at the first part.
- The kind is changed after uploading: the mismatch is explained, nothing is lost.
- Video seeking in Safari: byte ranges are honoured.
- Someone submits another person's or an already attached file id: refused.

### Task 1: Rules and type detection
Files: `lib/submission-rules.ts` (add "Video"), `lib/file-rules.ts`, `lib/file-type.ts`, `tests/unit/file-rules.test.ts`
- `FileType`, `allowedTypes(kind): FileType[]`, `acceptFor(kind): string`, `typeFromName(name): FileType|null`, `maxBytes(type)`, `partCount(size)`, `partLength(size, n)`, `checkFile(kind, {name,size}): string|null`, `detectFileType(bytes, name): FileType|null`
- [ ] failing tests → implement → pass → commit

### Task 2: Storage and upload endpoints
Files: `prisma/schema.prisma` + migration `submission_files`, `lib/file-store.ts`, `lib/submission-files.ts`, `app/api/material-files/route.ts`, `app/api/material-files/[id]/route.ts`, `tests/db/submission-files.test.ts`
- `POST /api/material-files/ {name,size}` → `{id}`; `PUT /api/material-files/<id>/?part=n` → `{done}`; errors `{error}`
- `attachable(ids): Promise<rows|null>`, `removeStored(rows)`, `cleanUpExpired()`
- [ ] failing tests → implement → pass → commit

### Task 3: Submit, delete, admin view
Files: `app/actions/submissions.ts`, `app/admin/files/[id]/route.ts`, admin submission page, DB tests
- [ ] failing tests (attach, foreign/incomplete/mismatched ids, delete removes bytes, ranges, no session) → implement → pass → commit

### Task 4: Form
Files: `lib/upload-client.ts`, `components/FilesField.tsx`, `components/SubmitForm.tsx`, material page, unit tests
- `uploadFile(file, {signal,onProgress,send?,wait?}): Promise<string>`; hidden inputs named `files`; submit disabled while uploading
- [ ] failing tests → implement → pass → commit

### Task 5: Verify
- [ ] lint, tsc, unit, db, build; browser run with a multi-part video; push; PR (not merged)
