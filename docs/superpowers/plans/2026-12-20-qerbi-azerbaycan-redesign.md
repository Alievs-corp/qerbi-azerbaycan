# Qərbi Azərbaycan portalı — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static Next.js site that reproduces all real content of qerbiazerbaycan.az in a new cinematic editorial design, deployed to GitHub Pages.

**Architecture:** A one-time (re-runnable) Node scraper turns the old PHP site into JSON files under `content/` and images under `public/media/`. Next.js App Router with `output: 'export'` reads that JSON at build time and statically generates every list and detail page. No server: forms post to an optional endpoint or fall back to WhatsApp.

**Tech Stack:** Next.js (latest, App Router, TypeScript), Tailwind CSS (latest), `next/font/google`, Vitest (unit), Playwright (e2e smoke), `node-html-parser` (scraper), GitHub Actions → GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-20-qerbi-azerbaycan-redesign-design.md`

## Global Constraints

- UI language Azerbaijani only; all copy comes from the old site — never invent facts, dates, names.
- Every heading must render `ə Ə ğ Ğ ı İ ş Ş ç Ç ö Ö ü Ü` in the chosen font itself, not a fallback.
- Colours: tünd yaşıl `#0f2a26`, firuzəyi `#1d4a47`, krem `#f5f0e1`, açıq sarı vurğu `#f3eea0`, mətn `#1b1b17`.
- Fonts: display `Playfair Display` (roman caps + italic for accent letters), body `Manrope`; both with `subsets: ['latin', 'latin-ext']`. If the glyph test (Task 10) fails for one, swap body → `Inter`, display → `Cormorant Garamond`.
- `basePath` comes from `process.env.NEXT_PUBLIC_BASE_PATH` (default `''`); CI sets `/qerbi-azerbaycan`. Every media URL goes through `withBase()`.
- No captions with place names on stock landscape photos; credits only in `content/credits.json` and the `/foto-menbeleri` page.
- Empty sections (Xəritələr, Sənədlər, Araşdırmalar, Foto-video, Xatirələr) show their old intro text + "Material göndər" CTA, no fake items.
- "Haqqımızda" keeps visible placeholders for Baş redaktor / İdeya müəllifi.
- Phone `050 228 29 31`, WhatsApp `https://wa.me/994502282931`.
- `prefers-reduced-motion` disables all non-essential animation.

## Review Focus

1. Duplicate names (region "Dərəçiçək" ×2, settlement "Ağkilsə" ×2) → each gets a unique slug and its own page (test in Task 2).
2. `İ`/`ı` slugification: JS `'İ'.toLowerCase()` yields `i̇`; the old site's `i-revan` slugs are this bug → `azSlug('İrəvan xanlığı') === 'irevan-xanligi'` (Task 2).
3. Missing data (person with no excerpt or image, article with no image, person with no years) → cards and detail pages render a styled placeholder, never a broken `<img>` (Tasks 6–7 tests).
4. basePath on GitHub Pages → images and links work under `/qerbi-azerbaycan/` (Task 10 e2e runs against a basePath build).
5. Long Azerbaijani words in giant display headings on a 360 px screen → no horizontal scroll (Task 10 e2e checks `scrollWidth <= innerWidth` on home and an article).

---

## File Structure

```
scripts/scrape/parse.ts          pure HTML→data parsers (tested)
scripts/scrape/slug.ts           azSlug + uniqueSlug
scripts/scrape/run.ts            fetch + download + write JSON (not unit-tested)
scripts/scrape/__fixtures__/     saved HTML samples from old site
content/articles.json  people.json  regions.json  pages/*.json  credits.json  timeline.json
lib/types.ts                     Article, Person, Region, Settlement, StaticPage, Credit
lib/content.ts                   typed loaders/queries over content/*.json
lib/base.ts                      withBase(path)
lib/whatsapp.ts                  buildWhatsAppUrl(form)
components/                      Header, MobileMenu, Footer, Hero, DisplayTitle, TicketButton,
                                 NumberedCard, ArticleCard, PersonCard, Prose, EmptySection, RoadTimeline, SubmitForm
app/                             routes (see tasks)
tests/unit/*.test.ts             Vitest
tests/e2e/*.spec.ts              Playwright
.github/workflows/pages.yml
```

---

### Task 1: Scaffold

**Files:** Create: Next.js app in repo root, `next.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `lib/base.ts`, `tests/unit/base.test.ts`

**Interfaces:** Produces `withBase(path: string): string` — prefixes `process.env.NEXT_PUBLIC_BASE_PATH ?? ''` to paths starting with `/`, leaves `http(s)://` untouched.

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*" --use-npm` (repo already has README + docs; keep them). Add dev deps `vitest`, `@playwright/test`, `node-html-parser`, `tsx`.
- [ ] **Step 2:** `next.config.ts`: `output: 'export'`, `basePath: process.env.NEXT_PUBLIC_BASE_PATH || ''`, `images: { unoptimized: true }`, `trailingSlash: true`.
- [ ] **Step 3: failing test** `tests/unit/base.test.ts`: with env `/qerbi-azerbaycan`, `withBase('/media/a.jpg') === '/qerbi-azerbaycan/media/a.jpg'`; `withBase('https://x.y/a') === 'https://x.y/a'`; with env unset, `withBase('/a') === '/a'`. Run `npx vitest run` → FAIL.
- [ ] **Step 4:** implement `lib/base.ts`; `npx vitest run` → PASS.
- [ ] **Step 5:** `npm run build` → `out/index.html` exists. Scripts in package.json: `test`, `test:e2e`, `scrape` (`tsx scripts/scrape/run.ts`).
- [ ] **Step 6:** commit `chore: scaffold Next.js static site`.

### Task 2: Slugs and HTML parsers

**Files:** Create `scripts/scrape/slug.ts`, `scripts/scrape/parse.ts`, `lib/types.ts`, fixtures (copy from scratchpad: home, tarix list, medeni-irs list, article detail `i-revan-xanligi`, medeni-irs detail 36, people list, person 41, mahallar list, region 12, settlement 88, haqqimizda, layihe-haqqinda), `tests/unit/slug.test.ts`, `tests/unit/parse.test.ts`

**Interfaces (Produces):**
```ts
// lib/types.ts
type Block = { type: 'p' | 'h2' | 'h3' | 'li'; text: string };
type Article = { slug: string; title: string; date: string /* YYYY-MM-DD */; categories: ('tarix'|'medeni-irs')[];
  image?: string; body: Block[]; author?: string; sourceUrl: string };
type Person = { slug: string; name: string; years?: string; image?: string; excerpt?: string; body: Block[]; sourceUrl: string };
type Settlement = { slug: string; name: string; summary: string; body: Block[]; status?: string; sourceUrl: string };
type Region = { slug: string; name: string; summary: string; source?: string; settlements: Settlement[]; sourceUrl: string };
type StaticPage = { slug: string; eyebrow?: string; title: string; blocks: Block[] };
type Credit = { file: string; author: string; source: string; license: string };
// slug.ts
azSlug(s: string): string; uniqueSlug(base: string, taken: Set<string>): string
// parse.ts — each takes raw HTML string
parseArticleList(html): { title: string; url: string; date?: string; image?: string }[]
parseArticleDetail(html): Omit<Article,'slug'|'categories'|'sourceUrl'>
parsePeopleList(html): { name: string; url: string; excerpt?: string }[]
parsePersonDetail(html): Pick<Person,'name'|'years'|'image'|'body'>
parseRegionList(html): { name: string; url: string; summary: string }[]
parseRegionDetail(html): { source?: string; settlements: { name: string; url: string; summary: string }[] }
parseSettlementDetail(html): Pick<Settlement,'body'|'status'>
parseStaticPage(html): Omit<StaticPage,'slug'>
```

- [ ] **Step 1: failing tests** `slug.test.ts`: `azSlug('İrəvan xanlığı') === 'irevan-xanligi'`; `azSlug('Şeyxülislam Fazil İrəvani') === 'seyxulislam-fazil-irevani'`; `azSlug('Dərəkənd-Parçenis') === 'derekend-parcenis'`; `azSlug('Göyçə') === 'goyce'`; `uniqueSlug('agkilse', new Set(['agkilse'])) === 'agkilse-2'`.
- [ ] **Step 2: failing tests** `parse.test.ts` against fixtures: article list from `tarix` fixture has 15 items, first `{ title: 'İrəvanda Azərbaycan dilində mətbuatın tarixi', date: '10.12.2026' }`; `parseArticleDetail(i-revan-xanligi)` → title `İrəvan xanlığı`, date `2026-12-09`, image `/uploads/news/83183b848afa37e0cc55744ec9131b1d.jpg`, body length > 30, author `Nazim Mustafa, tarix üzrə fəlsəfə doktoru`, no block text contains `Baxış sayı`; `parsePersonDetail(41)` → name `Əhməd Cəmil`, years `1913 — 1977`; people list includes an entry for `Abbas Məhəmmədzadə` with `excerpt` undefined; region list has 16 entries, two named `Dərəçiçək`; `parseRegionDetail(12)` → source `Mənbə: Prezident Kitabxanası — İrəvan xanlığı.`, settlements include two named `Ağkilsə`; `parseSettlementDetail(88)` → first block starts `Cil kəndi Krasnoselo`, status `Yoxlanılıb`, and no block contains the placeholder text `bu bölmədə yerləşdiriləcək`. `<br />` inside `.article-body`/`.detail-box p` splits into separate `p` blocks; empty lines dropped. Run → FAIL.
- [ ] **Step 3:** implement with `node-html-parser`. Selectors: article detail `.article-body`, `.article-meta`, `h1`; medeni-irs detail `h1.article-title`, `img.article-image`, `.date`, `.article-body`; person `article.person-article h1`, `.article-years`, `.article-body`; settlement `section.detail-box p`, `.status-label` (strip `Məlumatın statusu:`); static pages `main` minus nav/footer/`a.back-link`. Author = trailing short lines of the body (≤ 2 lines, < 80 chars, after last long paragraph) moved to `author`.
- [ ] **Step 4:** `npx vitest run` → PASS. **Step 5:** commit `feat(scrape): parsers and az slugs`.

### Task 3: Run the scrape, commit content

**Files:** Create `scripts/scrape/run.ts`; generated `content/*.json`, `content/pages/{layihe-haqqinda,haqqimizda,menbeler,elaqe,xeriteler,senedler,arasdirmalar,foto-video,xatireler,material-gonder}.json`, `public/media/**`

**Interfaces:** Consumes Task 2. Produces the JSON files typed by `lib/types.ts`; image fields hold `/media/<name>` (no basePath).

- [ ] **Step 1:** `run.ts`: base `https://qerbiazerbaycan.az`, UA `Mozilla/5.0 (compatible; site-migration)`, 300 ms delay between requests. Articles = union of `pages/tarix.php`, `pages/medeni-irs.php` and home "Son yeniliklər" lists, deduped by title; categories from which list(s) contained it (home-only → `tarix`). Article slug = `azSlug(title)` + `uniqueSlug`. People from list + detail; Regions from list + detail + each settlement detail (slug unique within region). Download every referenced `/uploads/...` image to `public/media/` (keep filename); on 404 drop the field. Static pages via `parseStaticPage`. `meqsed.php` is 404 → `/meqsed` page is built in Task 8 from the "Layihənin əsas istiqamətləri" list in `layihe-haqqinda.json`.
- [ ] **Step 2:** `npm run scrape`. Verify: `node -e` prints counts — articles ≥ 25, people ≥ 30, regions = 16, total settlements ≥ 80; no JSON value contains `�` or `Baxış sayı`.
- [ ] **Step 3:** spot-check 3 records by hand against the live site (one article, one person, one settlement).
- [ ] **Step 4:** commit `feat(content): import content from qerbiazerbaycan.az`.

### Task 4: Content queries

**Files:** Create `lib/content.ts`, `tests/unit/content.test.ts`

**Interfaces (Produces):** `getArticles(category?: 'tarix'|'medeni-irs'): Article[]` (date desc, then title); `getArticle(slug): Article | undefined`; `getLatestArticles(n: number): Article[]`; `getPeople(): Person[]` (old-site order); `getPerson(slug)`; `getRegions(): Region[]` (az collation `localeCompare(b,'az')`); `getRegion(slug)`; `getSettlement(regionSlug, settlementSlug)`; `getPage(slug): StaticPage`; `getCredits(): Credit[]`; `getTimeline(): { year: string; label: string; articleSlug: string }[]`.

- [ ] **Step 1: failing tests**: `getArticles('tarix')` all have `'tarix'` in categories and are date-desc; `getLatestArticles(6).length === 6`; every slug across articles/people/regions is unique within its collection; every `articleSlug` in timeline resolves via `getArticle`; `getRegions()[0].name === 'Abaran'`.
- [ ] **Step 2:** write `content/timeline.json` — 5–6 points, each label and year taken verbatim from an existing article title/body (e.g. `İrəvan xanlığı` / `XVIII əsr` from the `irevan-xanligi` article; `1828` Türkmənçay from the same article's body; teatr `1928` from the theatre article). No point without a source article.
- [ ] **Step 3:** implement; tests PASS. **Step 4:** commit `feat: content query layer`.

### Task 5: Design system + layout

**Files:** Create `app/layout.tsx`, `app/globals.css` (Tailwind theme tokens), `components/{Header,MobileMenu,Footer,DisplayTitle,TicketButton,NumberedCard,Prose,EmptySection}.tsx`, `app/not-found.tsx`, `tests/unit/display-title.test.tsx`

**Interfaces (Produces):**
- `DisplayTitle({ text: string; accents?: number[]; as?: 'h1'|'h2'; tone?: 'light'|'dark' })` — renders uppercase Playfair; characters at indices in `accents` render as `<em>` in Playfair italic (the reference's "V/T" swash look). Default `accents` = first letter of each word ≥ 5 chars.
- `TicketButton({ href; children; variant?: 'yellow'|'dark' })` — ticket shape via CSS mask with notched sides.
- `NumberedCard({ n: number; title; text?; href; image? })` — `01.` style numeral.
- `Prose({ blocks: Block[] })`, `EmptySection({ page: StaticPage; ctaHref: string })`.
- Menu items (exact labels): Ana səhifə, Tariximiz, Mahallar və kəndlər, Şəxsiyyətlər, Mədəni irsimiz, Arxiv ▾ (Tarixi xəritələr, Sənədlər və arxiv, Araşdırmalar, Foto və video, Xatirələr), Layihə ▾ (Layihə haqqında, Haqqımızda, Məqsəd və missiya, Mənbələr və istinadlar, Əlaqə), CTA ticket "Material göndər". Footer: logo, "Tariximiz · Yaddaşımız · İrsimiz", all links, phone, "Foto mənbələri", `© 2026 Qərbi Azərbaycan`.

- [ ] **Step 1: failing test** (Vitest + `@testing-library/react`, jsdom): `DisplayTitle text="Gələcəyə daşıyırıq" accents={[0]}` renders an `em` containing `G` and full textContent `GƏLƏCƏYƏ DAŞIYIRIQ` (uppercase via `toLocaleUpperCase('az')` so `i → İ`); a test that `DisplayTitle text="tarix"` yields `TARİX`.
- [ ] **Step 2:** implement components; header transparent over hero, solid `#0f2a26` after scroll; mobile menu full-screen, focus-trapped, closes on Escape.
- [ ] **Step 3:** tests PASS; `npm run build` PASS. **Step 4:** commit `feat(ui): design system and layout`.

### Task 6: Home page

**Files:** Create `app/page.tsx`, `components/{Hero,RoadTimeline,ArticleCard}.tsx`, landscape images in `public/media/landscapes/` + entries in `content/credits.json`

**Interfaces:** Consumes `getLatestArticles`, `getTimeline`, `getCredits`. `ArticleCard({ article: Article; variant?: 'photo'|'paper' })` — without `image` renders a `#1d4a47` panel with an ornamental pattern.

Sections in order (copy verbatim from `content/pages`/home): Hero (full-bleed mountain photo, eyebrow `RƏQƏMSAL TARİX VƏ MƏDƏNİ İRS PLATFORMASI`, title `Qərbi Azərbaycanın tarixi yaddaşı`, lead text, ticket `Mahalları kəşf et →` → `/mahallar/`) with `RoadTimeline` overlay on desktop (stacked list on mobile); "Keçmişi qorumaq, gələcəyə çatdırmaq" (cream); "Portalın bölmələri" 9 `NumberedCard`s 01–09 with old descriptions; "Öz kəndinin tarixini yaşat" (photo band); "Son yeniliklər" 6 `ArticleCard`s on `#0f2a26`; final CTA "Sizin də paylaşacağınız bir tarix var?" → `/material-gonder/`.

- [ ] **Step 1:** download 4–6 landscape photos (Unsplash/Wikimedia, license allows reuse), record in `credits.json`; no place-name captions.
- [ ] **Step 2: failing test** `tests/unit/article-card.test.tsx`: card with no `image` renders no `img` element and still renders title + formatted date `10.12.2026`.
- [ ] **Step 3:** implement; test PASS; build PASS. **Step 4:** commit `feat: home page`.

### Task 7: Articles + people

**Files:** Create `app/tariximiz/page.tsx`, `app/medeni-irs/page.tsx`, `app/meqaleler/[slug]/page.tsx`, `app/sexsiyyetler/page.tsx`, `app/sexsiyyetler/[slug]/page.tsx`, `components/PersonCard.tsx`, `tests/unit/person-card.test.tsx`

**Interfaces:** Consumes Task 4 queries; `generateStaticParams` from `getArticles()` / `getPeople()`. `PersonCard({ person: Person })` — no image → monogram (initials) on `#1d4a47`.

- [ ] **Step 1: failing test**: `PersonCard` for `Abbas Məhəmmədzadə` (no image, no excerpt) renders monogram `AM`, no `img`, no empty `<p>`.
- [ ] **Step 2:** list pages: photo hero + `DisplayTitle` + grid (first item large, like reference "What businesses get"). Article detail: hero with article image (or landscape), meta (date, categories as ticket labels), `Prose`, author line, "Digər məqalələr" (3 same-category). Person detail: name, years, portrait, `Prose`, back link.
- [ ] **Step 3:** tests + build PASS. **Step 4:** commit `feat: articles and people pages`.

### Task 8: Regions, settlements, static and empty pages

**Files:** Create `app/mahallar/page.tsx`, `app/mahallar/[region]/page.tsx`, `app/mahallar/[region]/[settlement]/page.tsx`, `components/RegionSearch.tsx` (client), `app/{layihe-haqqinda,haqqimizda,meqsed,menbeler,xeriteler,senedler,arasdirmalar,foto-video,xatireler,foto-menbeleri}/page.tsx`, `tests/unit/region-search.test.tsx`

**Interfaces:** `RegionSearch({ items: { name: string; href: string; summary: string; kind: 'mahal'|'kənd' }[] })` — case- and diacritic-insensitive filter (`azSlug(query)` contained in `azSlug(name)`).

- [ ] **Step 1: failing test**: typing `goyce` shows `Göyçə`; typing `GÖYÇƏ` shows `Göyçə`; typing `zzz` shows the text `Heç nə tapılmadı`.
- [ ] **Step 2:** `/mahallar/` = 16 region cards numbered 01–16 + search across regions and settlements. Region page = summary, source note, settlement grid. Settlement page = `Prose`, status label (if any), breadcrumb `Mahallar / Göyçə / Cil`. Settlements whose body is only the one-line summary show it plus a "Bu kənd haqqında məlumatınız var?" ticket to `/material-gonder/`.
- [ ] **Step 3:** static pages render `getPage(slug)` with `Prose`; `/meqsed/` renders the "Layihənin əsas istiqamətləri" list from `layihe-haqqinda.json` as `NumberedCard`s; `/haqqimizda/` keeps the `_______` placeholders styled as dashed lines; empty sections use `EmptySection`.
- [ ] **Step 4:** tests + build PASS. **Step 5:** commit `feat: regions, settlements and static pages`.

### Task 9: Forms

**Files:** Create `lib/whatsapp.ts`, `components/SubmitForm.tsx` (client), `app/material-gonder/page.tsx`, `app/elaqe/page.tsx`, `tests/unit/whatsapp.test.ts`

**Interfaces:** `type SubmitFormData = { name: string; phone: string; email?: string; kind: 'Foto'|'Sənəd'|'Xatirə'|'Araşdırma'|'Xəritə'|'Digər'; place?: string; description: string; link?: string }`; `buildWhatsAppUrl(d: SubmitFormData): string` → `https://wa.me/994502282931?text=` + `encodeURIComponent` of lines `Ad: …`, `Telefon: …`, optional lines omitted when empty.

- [ ] **Step 1: failing tests**: URL starts with `https://wa.me/994502282931?text=`; decoded text contains `Ad: Aysel` and `Növ: Foto`; with no `link`, decoded text has no `Link:` line; `ə` survives round-trip.
- [ ] **Step 2:** `SubmitForm`: native validation (name, phone, description required). If `NEXT_PUBLIC_FORM_ENDPOINT` set → `fetch` POST JSON, success/error states; else submit button text `WhatsApp ilə göndər` opens `buildWhatsAppUrl`. Note under form: no file upload — share a Google Drive/Dropbox link. Contact page: phone (tel link), WhatsApp ticket, form with `kind` hidden as `Digər`.
- [ ] **Step 3:** tests + build PASS. **Step 4:** commit `feat: submission and contact forms`.

### Task 10: E2E, glyph check, deploy

**Files:** Create `tests/e2e/smoke.spec.ts`, `.github/workflows/pages.yml`; Modify `README.md`

- [ ] **Step 1: e2e tests** (Playwright serving `out/` built with `NEXT_PUBLIC_BASE_PATH=/qerbi-azerbaycan` via `npx serve` mapped to that prefix):
  - every route in a list (home, each list page, first article, first person, `/mahallar/goyce/`, one settlement, every static page) returns 200 and has an `h1`;
  - no `img` on those pages has `naturalWidth === 0`;
  - glyph test: in page, for each font family (Playfair Display, Manrope) and each char of `əƏğĞıİşŞçÇöÖüÜ`, canvas `measureText` width with `"<family>", monospace` equals width with `"<family>", serif` (equal ⇒ glyph present in the font);
  - at 360×800 on `/` and the first article: `document.documentElement.scrollWidth <= innerWidth`;
  - mobile menu opens, Escape closes it.
- [ ] **Step 2:** run `npm run test:e2e` → all PASS (fix failures in the owning component).
- [ ] **Step 3:** workflow: on push to `main` → `npm ci`, `npm test`, build with `NEXT_PUBLIC_BASE_PATH=/qerbi-azerbaycan`, touch `out/.nojekyll`, `actions/upload-pages-artifact` + `actions/deploy-pages`.
- [ ] **Step 4:** README: what the project is, `npm run dev`, `npm run scrape`, deploy URL, how to set `NEXT_PUBLIC_FORM_ENDPOINT`.
- [ ] **Step 5:** commit `ci: GitHub Pages deploy and e2e smoke`. Enabling Pages in repo settings (`gh api -X POST repos/Diana19ph/qerbi-azerbaycan/pages -f build_type=workflow`) happens only after the user approves pushing.
