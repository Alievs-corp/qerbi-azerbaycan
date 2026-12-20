# Qərbi Azərbaycan — Next.js backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the site from static JSON to PostgreSQL with a password-protected admin panel for articles, people, regions/settlements, image uploads and the "Material göndər" inbox, deployable to Vercel + Neon.

**Architecture:** Next.js 16 in server mode. Prisma 7 (`@prisma/adapter-pg`) is the only data access; `lib/content.ts` keeps its function names but becomes async and DB-backed, so existing pages change only by `await`. Admin mutations are server actions guarded by a signed-cookie session and followed by `revalidatePath`. Images go to Vercel Blob (local `public/uploads/` fallback in dev).

**Tech Stack:** Next.js 16, Prisma 7 + PostgreSQL 17 (Docker locally, Neon in prod), `jose`, `bcryptjs`, `zod`, `@vercel/blob`, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-20-qerbi-backend-design.md` (and the frontend spec it builds on)

## Global Constraints

- Public URLs and page designs from PR #11–#18 stay unchanged.
- No YouTube TV / left-right news section (requested, then withdrawn by the user).
- Single admin: `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (bcrypt), `SESSION_SECRET` (≥32 chars) from env; never committed. `.env.example` lists every variable with a dummy value.
- Every write path (server action / route handler) calls `requireAdmin()` itself — `proxy.ts` is only an optimistic redirect.
- Uploads: jpg/png/webp only, ≤ 5 MB.
- Submission statuses exactly: `yeni`, `oxundu`, `derc_edildi`, `redd_edildi` (labels: Yeni, Oxundu, Dərc edildi, Rədd edildi).
- UI text Azerbaijani; admin uses the site palette, plain and functional.
- Tests run against a separate database (`DATABASE_URL_TEST`), never the dev or prod DB.

## Review Focus

1. Unauthenticated POST to any admin server action (calling the action id directly, bypassing the page) → rejected, nothing written (Task B2 test calls actions without a session).
2. Two articles with the same title / an admin-edited slug that collides → second save gets `-2` or a clear "Bu slug artıq var" error, never a 500 (Task B4).
3. Seed run twice → same row counts, no duplicates, body text identical to JSON (Task B1).
4. A newly created article/person/settlement is reachable at its public URL right after saving (no 404 from `dynamicParams=false` or stale cache) (Task B4/B5 e2e in B8).
5. Oversized or non-image upload (e.g. 8 MB jpg, `.svg`, `.php` renamed `.jpg`) → rejected with a message; magic bytes checked, not just extension (Task B3).

---

## File Structure

```
docker-compose.yml, .env.example
prisma/schema.prisma, prisma.config.ts, prisma/seed.ts
lib/db.ts                  Prisma client singleton
lib/content.ts             (rewritten) async DB queries, same names as before
lib/blocks.ts              blocksToText / textToBlocks for the admin editor
lib/auth/session.ts        createSession, readSession, deleteSession (jose, cookies)
lib/auth/password.ts       verifyPassword (bcryptjs)
lib/auth/guard.ts          requireAdmin()
lib/rate-limit.ts          in-memory sliding window
lib/upload.ts              saveImage(file): Promise<string>
lib/validation.ts          zod schemas: articleInput, personInput, regionInput, settlementInput, submissionInput
proxy.ts                   redirects /admin/* (except /admin/giris) without session cookie
app/admin/...              login, dashboard, CRUD pages, inbox
app/actions/...            server actions per entity
tests/unit/*.test.ts, tests/db/*.test.ts (DB-backed, run with `npm run test:db`), tests/e2e/admin.spec.ts
```

---

### Task B1: Server mode, Prisma schema, seed, DB-backed content layer

**Files:** Modify `next.config.ts`, `package.json`, `lib/content.ts`, every page that calls content functions (add `await`), `app/meqaleler/[slug]`, `app/sexsiyyetler/[slug]`, `app/mahallar/[region]`, `.../[settlement]` (set `dynamicParams = true`, keep `generateStaticParams`). Create `docker-compose.yml`, `.env.example`, `prisma/schema.prisma`, `prisma.config.ts`, `prisma/seed.ts`, `lib/db.ts`, `tests/db/seed.test.ts`, `tests/db/content.test.ts`, `vitest.db.config.mts`.

**Interfaces (Produces):**
- Prisma models: `Article { id, slug @unique, title, date DateTime @db.Date, categories String[], image String?, body Json, author String?, sourceUrl String?, published Boolean @default(true), createdAt, updatedAt }`, `Person { id, slug @unique, name, years String?, image String?, excerpt String?, body Json, sourceUrl String?, sortOrder Int }`, `Region { id, slug @unique, name, summary, source String?, settlements Settlement[] }`, `Settlement { id, regionId, slug, name, summary, body Json, status String?, sourceUrl String?, @@unique([regionId, slug]) }`, `Submission { id, name, phone, email String?, kind String, place String?, description, link String?, status String @default("yeni"), createdAt, ip String? }`.
- `lib/content.ts`: same names/types as today, all `async` (e.g. `getArticles(category?): Promise<Article[]>`), only `published` articles on public queries; `getPage`, `getCredits`, `getTimeline` stay JSON-backed and sync.
- `seed(prisma): Promise<{articles:number; people:number; regions:number; settlements:number}>` — upsert by slug, idempotent.

- [ ] **Step 1:** `docker-compose.yml` with `postgres:17` (dev DB `qerbi`, test DB `qerbi_test` via init script), `.env.example`; `npm i @prisma/client @prisma/adapter-pg pg` and `npm i -D prisma @types/pg`; schema as above; `npx prisma migrate dev --name init`.
- [ ] **Step 2: failing DB tests** `tests/db/seed.test.ts`: after `seed()` on an empty test DB counts are 27/41/16/88; running `seed()` again leaves counts unchanged; `irevan-xanligi` body equals JSON body. `tests/db/content.test.ts`: port the existing `tests/unit/content.test.ts` assertions to the async API (sort order, az collation `Abaran` first, `getSettlement('goyce','cil')`), plus: an article with `published=false` is not returned by `getArticles()` nor `getArticle()`. Run `npm run test:db` → FAIL.
- [ ] **Step 3:** implement `lib/db.ts`, `prisma/seed.ts`, rewrite `lib/content.ts`; delete `tests/unit/content.test.ts` (moved). Remove `output: 'export'`/`basePath` from `next.config.ts` (keep `trailingSlash`, `images.unoptimized`); `withBase` stays (returns path unchanged when env is empty). Add `await` in pages.
- [ ] **Step 4:** `npm run test:db` PASS, `npm test` PASS, `npm run build` PASS with the dev DB running.
- [ ] **Step 5:** commit `feat(db): Prisma + Postgres, seed from scraped content`.

### Task B2: Admin authentication

**Files:** Create `lib/auth/{session,password,guard}.ts`, `lib/rate-limit.ts`, `proxy.ts`, `app/admin/giris/page.tsx`, `app/actions/auth.ts`, `app/admin/layout.tsx`, `app/admin/page.tsx` (dashboard: counts + latest 5 submissions), `scripts/hash-password.ts`, `tests/unit/session.test.ts`, `tests/unit/rate-limit.test.ts`, `tests/db/auth-guard.test.ts`.

**Interfaces (Produces):** `createSession(): Promise<void>`; `readSession(): Promise<{ user: string } | null>`; `deleteSession(): Promise<void>`; `verifyPassword(plain: string, hash: string): Promise<boolean>`; `requireAdmin(): Promise<{ user: string }>` (redirects to `/admin/giris/` when absent); `rateLimit(key: string, limit: number, windowMs: number): boolean` (true = allowed); actions `login(prev, formData)`, `logout()`.

- [ ] **Step 1: failing tests:** session token signed with `SESSION_SECRET` round-trips; token signed with another secret or expired → `null`; `rateLimit('ip',5,900000)` allows 5 then blocks the 6th, allows again after the window (fake timers); `verifyPassword` true for the matching bcrypt hash, false otherwise; `requireAdmin()` with no cookie throws Next's redirect to `/admin/giris/` (later tasks reuse this check for every action).
- [ ] **Step 2:** implement; cookie `qa_session`, HttpOnly, Secure in production, SameSite=Lax, 7 days. Login page: username + password, error "İstifadəçi adı və ya şifrə yanlışdır", lock message after limit "Çox cəhd edildi. 15 dəqiqə sonra yenidən yoxlayın." `proxy.ts` matcher `/admin/:path*` excluding `/admin/giris`.
- [ ] **Step 3:** tests PASS; manual: `npx tsx scripts/hash-password.ts` prints a hash for `.env`. **Step 4:** commit `feat(admin): login, session and guard`.

### Task B3: Image upload

**Files:** Create `lib/upload.ts`, `app/actions/upload.ts`, `components/admin/ImageField.tsx`, `tests/unit/upload.test.ts`.

**Interfaces (Produces):** `detectImageType(bytes: Uint8Array): 'jpg'|'png'|'webp'|null`; `saveImage(file: File): Promise<string>` → Blob URL (when `BLOB_READ_WRITE_TOKEN`) or `/uploads/<uuid>.<ext>`; throws `UploadError` with Azerbaijani message. `ImageField({ name, defaultValue? })` — preview + file input + hidden value.

- [ ] **Step 1: failing tests:** magic bytes for jpg/png/webp detected; PNG bytes named `.jpg` → `'png'`; SVG text and a PHP script named `.jpg` → `null`; 5 MB + 1 byte → `UploadError('Şəkil 5 MB-dan böyük ola bilməz')`; local fallback writes the file and returns `/uploads/…`.
- [ ] **Step 2:** implement (`@vercel/blob` `put` with `access: 'public'`). Add `public/uploads/` to `.gitignore`. **Step 3:** PASS. **Step 4:** commit `feat(admin): image upload`.

### Task B4: Admin — articles

**Files:** Create `lib/blocks.ts`, `lib/validation.ts` (articleInput), `app/actions/articles.ts`, `app/admin/meqaleler/page.tsx` (list + search + "Yeni məqalə"), `app/admin/meqaleler/yeni/page.tsx`, `app/admin/meqaleler/[id]/page.tsx`, `components/admin/ArticleForm.tsx`, `tests/unit/blocks.test.ts`, `tests/db/articles-actions.test.ts`.

**Interfaces (Produces):** `textToBlocks(text: string): Block[]` (blank line → new `p`; `## x` → `h2`; `### x` → `h3`; `- x` → `li`); `blocksToText(blocks: Block[]): string` (inverse); actions `createArticle(prev, fd)`, `updateArticle(id, prev, fd)`, `deleteArticle(id)` → each calls `requireAdmin()`, validates with zod, `revalidatePath` for `/`, the list page(s) and the article URL.

- [ ] **Step 1: failing tests:** `blocksToText(textToBlocks(t)) === t` for a sample with p/h2/h3/li; every seeded article body round-trips through `blocksToText` → `textToBlocks` unchanged; DB: create with a title that already exists gets slug `…-2`; update with a manually typed slug that collides returns `{ error: 'Bu slug artıq var' }`; title empty → field error `Başlıq tələb olunur`; delete removes the row; all three without session → redirect, row count unchanged.
- [ ] **Step 2:** implement; form fields: başlıq, slug (auto from title, editable), tarix, kateqoriyalar (checkbox tarix / medeni-irs), şəkil (`ImageField`), müəllif, mətn (textarea with the markup hint), dərc olunub (checkbox). Delete asks `confirm()`.
- [ ] **Step 3:** PASS. **Step 4:** commit `feat(admin): articles CRUD`.

### Task B5: Admin — people, regions, settlements

**Files:** Create `app/actions/{people,regions}.ts`, `app/admin/sexsiyyetler/**`, `app/admin/mahallar/**` (region list → region edit with its settlements list → settlement edit), `components/admin/{PersonForm,RegionForm,SettlementForm}.tsx`, extend `lib/validation.ts`, `tests/db/people-regions-actions.test.ts`.

**Interfaces:** actions `createPerson/updatePerson/deletePerson`, `createRegion/updateRegion/deleteRegion` (delete refused with `Əvvəlcə bu mahalın kəndlərini silin` when it has settlements), `createSettlement(regionId, …)/updateSettlement/deleteSettlement`; same guard/validate/revalidate pattern as B4. Settlement slug unique per region only.

- [ ] **Step 1: failing tests:** person create/update/delete happy path + no-session redirect; region delete with settlements returns the refusal error; two settlements named `Ağkilsə` in one region get `agkilse` / `agkilse-2`; same settlement slug allowed in different regions.
- [ ] **Step 2:** implement. **Step 3:** PASS. **Step 4:** commit `feat(admin): people, regions and settlements`.

### Task B6 (replaces old #9): Material göndər → DB + admin inbox

**Files:** Create `app/actions/submissions.ts`, `components/SubmitForm.tsx`, `app/material-gonder/page.tsx`, `app/elaqe/page.tsx`, `app/admin/muracietler/page.tsx` (filter by status, newest first), `app/admin/muracietler/[id]/page.tsx` (details + status buttons), `lib/whatsapp.ts`, `tests/unit/whatsapp.test.ts`, `tests/db/submissions.test.ts`.

**Interfaces:** `submitMaterial(prev, fd): Promise<{ ok: true } | { errors: Record<string,string> }>` (public, honeypot field `website` must be empty, `rateLimit(ip, 5, 3600000)`); `setSubmissionStatus(id, status)` (admin); `buildWhatsAppUrl(d: SubmitFormData): string` (from the old plan's Task 9, unchanged tests).

- [ ] **Step 1: failing tests:** valid submission stored with status `yeni`; honeypot filled → `{ ok: true }` but nothing stored; 6th submission from one IP within an hour → error `Çox müraciət göndərildi. Bir saat sonra yenidən cəhd edin.`; missing name/phone/description → field errors; `setSubmissionStatus` without session → redirect; with session → status changes; whatsapp tests from the old plan.
- [ ] **Step 2:** implement; success state text: `Materialınız göndərildi. Redaksiya yoxladıqdan sonra sizinlə əlaqə saxlayacaq.`; below the form a note: fayl yükləmə yoxdur — Google Drive / Dropbox linki əlavə edin; WhatsApp link shown as an alternative.
- [ ] **Step 3:** PASS. **Step 4:** commit `feat: submissions stored in DB with admin inbox`.

### Task B7 (replaces old #10): E2E and Vercel deploy

**Files:** Create `tests/e2e/smoke.spec.ts`, `tests/e2e/admin.spec.ts`, `docs/deploy.md`; Modify `playwright.config.ts` (run `next start` against the test DB, seeded), `README.md`; delete `tests/e2e/serve-out.mjs` and the `build:pages` script.

- [ ] **Step 1: e2e:** smoke (every public route 200 + `h1`; no broken `img`; glyph test for `əƏğĞıİşŞçÇöÖüÜ` in Playfair Display and Manrope via canvas width comparison; 360 px no horizontal scroll on `/` and an article; mobile menu opens/Escape closes); admin: `/admin/` without login redirects to `/admin/giris/`; wrong password shows the error; login → create article "Test məqaləsi" → public `/meqaleler/test-meqalesi/` shows it → delete → 404; submit the public form → appears in the inbox as `Yeni`.
- [ ] **Step 2:** `npm run test:e2e` PASS.
- [ ] **Step 3:** `docs/deploy.md`: create Neon project → copy `DATABASE_URL`; import repo in Vercel; set env vars (`DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `BLOB_READ_WRITE_TOKEN`); build command `prisma migrate deploy && next build`; run seed once (`npx prisma db seed` with the Neon URL); attach `qerbiazerbaycan.az` later. Account creation and secrets are done by the user.
- [ ] **Step 4:** commit `ci: e2e tests and Vercel deploy guide`.
