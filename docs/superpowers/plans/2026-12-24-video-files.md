# Video Files Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Admin uploads a video file instead of giving a YouTube link; visitors play it on the site.
**Architecture:** `Video` points at a `SubmissionFile`, uploaded through the existing part-by-part endpoints; a public route serves only files that belong to a video.
**Tech Stack:** Next.js 16, Prisma 7, zod, Vitest, Playwright.
**Spec:** `docs/superpowers/specs/2026-12-24-video-files-design.md`

## Global Constraints
- UI text in Azerbaijani. MP4, MOV, WEBM up to 200 MB. Submission files never become public.

## Review Focus
- Cleaning up unsent files must not remove a published video's file.
- A photo or PDF uploaded as the video: refused.
- Editing the title without touching the file: saves, file stays.
- A video without a known duration, or one the browser cannot decode: no crash, no poster.
- Saving while the upload is running: held back.

### Task 1: Data and server
Files: `prisma/schema.prisma`, migration `20261224200000_video_files`, `lib/submission-files.ts`, `lib/file-response.ts`, `lib/validation.ts`, `lib/content.ts`, `app/actions/videos.ts`, `app/videos/[id]/route.ts`

Produces: `dropFile(id: string): Promise<void>`, `fileResponse(req, file, opts): Promise<Response>`, `Video = { youtubeId?, src?, poster?, … }`

- [ ] `tests/db/video-files.test.ts` fails, implement, passes

### Task 2: Panel and site
Files: `components/admin/VideoField.tsx`, `lib/video-poster.ts`, `components/admin/AdminForm.tsx`, `components/VideoCard.tsx`, `app/admin/(panel)/videolar/**`

- [ ] unit tests for `VideoField` and `VideoCard` fail, implement, pass
- [ ] `tests/e2e/videos.spec.ts`: upload, play, delete
