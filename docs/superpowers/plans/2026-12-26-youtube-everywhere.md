# YouTube in Every Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** The admin picks which menu pages a video shows on; people sending material can give a YouTube link.
**Architecture:** `Video.pages String[]` holds page paths, chosen from a list built from `NAV`. A server component `PageVideos` renders a page's videos. `Submission.youtube` holds the sent link.
**Tech Stack:** Next.js 16, Prisma 7, zod, Vitest, Playwright.
**Spec:** `docs/superpowers/specs/2026-12-26-youtube-everywhere-design.md`

## Global Constraints
- UI text in Azerbaijani. Pages without videos look as before. Nothing sent by a visitor is published by itself.

## Review Focus
- Videos that existed before: still on the home page and `/foto-video/`.
- No page ticked: a form message, not a video that shows nowhere.
- A page path that is not in the menu: refused.
- A failed save keeps the ticks.
- A visitor's look-alike or non-YouTube link: refused; one without `https://`: accepted.

### Task 1: Pages of a video
Files: `prisma/schema.prisma`, migration `20261226120000_youtube_everywhere`, `lib/video-pages.ts`, `lib/validation.ts`, `lib/content.ts`, `components/admin/PagesField.tsx`, `AdminForm.tsx`, `forms.tsx`, `app/admin/(panel)/videolar/**`

Produces: `VIDEO_PAGES: {group?: string; pages: NavLink[]}[]`, `DEFAULT_VIDEO_PAGES`, `isVideoPage(s)`, `getVideos(page?: string, n?: number)`

- [ ] `tests/db/videos.test.ts`, `tests/unit/pages-field.test.tsx` fail, implement, pass

### Task 2: Public pages
Files: `components/PageVideos.tsx` (`PageVideos({ page: string })`), every page in `NAV`, `TextPage`, `EmptySection`

- [ ] `tests/e2e/videos.spec.ts`: a video ticked for every page shows on every page; passes

### Task 4: Videos of one item
Files: migration `20261226130000_item_videos`, `lib/validation.ts`, `lib/content.ts`, `components/ItemVideos.tsx`, the four admin forms and public pages

- [ ] `articles-actions`, `people-regions-actions` DB tests and `tests/e2e/videos.spec.ts` fail, implement, pass

### Task 3: YouTube link in the public form
Files: `lib/validation.ts`, `app/actions/submissions.ts`, `components/SubmitForm.tsx`, `lib/whatsapp.ts`, `app/admin/(panel)/muracietler/[id]/page.tsx`, `mexfilik/page.tsx`

- [ ] `tests/db/submissions.test.ts`, `tests/unit/submit-form.test.tsx`, `tests/unit/whatsapp.test.ts` fail, implement, pass
