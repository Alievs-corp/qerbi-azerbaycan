# Qərbi Azərbaycan portalı: Next.js backend (design doc)

Tarix: 2026-12-20 · Əvvəlki sənəd: `2026-12-20-qerbi-azerbaycan-redesign-design.md` (frontend və məzmun köçürülməsi — PR #11–#18).

## Niyyət

İstifadəçi qərarı: backend Next.js ilə qurulur. Sayt statik demo olmaqdan çıxır: məzmun verilənlər bazasında saxlanır,
admin paneldən idarə olunur, "Material göndər" müraciətləri bazaya yazılır.

## Məqsədlər (istifadəçi təsdiqlədi)

1. **Admin paneli** `/admin` (girişlə): yazılar (məqalələr), şəxsiyyətlər, mahallar və kəndlər üçün əlavə et / redaktə et / sil; şəkil yükləmə.
2. **"Material göndər"**: forma bazaya yazılır; admin paneldə müraciətlər siyahısı, status: `yeni` → `oxundu` → `dərc edildi` / `rədd edildi`.
3. **PostgreSQL + Prisma**; köhnə saytdan götürülmüş məzmun (`content/*.json`) bir dəfə bazaya köçürülür (seed).
4. **Hosting:** Vercel + Neon PostgreSQL (pulsuz planlar).

## Non-goals

- YouTube TV və sağ/sol xəbər bölməsi (istifadəçi istəyib, sonra **geri götürüb** — qurulmur).
- Bir neçə redaktor / rollar (Claude-un qərarı: hələlik tək admin; sxem sonradan `User` cədvəli ilə genişlənə bilər).
- Formada fayl yükləmə (əvvəlki qərar: yalnız mətn + link) — admin üçün şəkil yükləmə isə var.
- Çoxdillilik, şərhlər, ictimai istifadəçi qeydiyyatı.

## Anti-goals

- Admin girişi olmadan hər hansı yazma əməliyyatı mümkün olsa — uğursuzluq.
- Mövcud frontend dizaynı və URL-lər dəyişsə — uğursuzluq (səhifələr eyni qalır, yalnız məlumat mənbəyi dəyişir).
- Köhnə saytdan köçürülmüş mətnlərin seed zamanı itməsi / pozulması.

## Yanaşmalar

1. **Next.js server mode + Prisma + Neon + Vercel** — seçildi. Bir layihə, frontend artıq Next.js-dədir,
   `lib/content.ts` bütün oxumaları bir yerdə saxlayır → JSON-dan DB-yə keçid bir fayldadır.
2. Ayrıca Spring Boot API + Next.js frontend — istifadəçi Next.js seçdi; iki deploy, iki dil.
3. Headless CMS (Strapi/Sanity) — xarici asılılıq, admin dizaynı və Azərbaycan dili üzərində az nəzarət.

## Necə qurulur (Claude-un qərarları)

- **Next.js rejimi:** `output: 'export'` və `basePath` götürülür. İctimai səhifələr statik/ISR qalır; admin dəyişikliyindən
  sonra `revalidatePath` ilə yenilənir. Detal səhifələrində `dynamicParams = true` (yeni əlavə olunan yazılar 404 verməsin).
- **ORM:** Prisma 7 + `@prisma/adapter-pg`. Modellər: `Article` (slug, title, date, categories[], image?, body Json, author?, sourceUrl?,
  published), `Person`, `Region`, `Settlement` (regionId FK), `Submission`, `Setting`-ə ehtiyac yoxdur.
  `body` — mövcud `Block[]` formatı (Json), admin redaktorunda sadə mətn ↔ blok çevrilməsi (boş sətir = yeni paraqraf, `## ` = başlıq, `- ` = siyahı).
- **Auth:** tək admin; `ADMIN_USERNAME` + `ADMIN_PASSWORD_HASH` (bcrypt) env-də. Giriş server action ilə; sessiya `jose` ilə imzalanmış
  HttpOnly/Secure/SameSite=Lax cookie (7 gün). `proxy.ts` `/admin/*`-ı optimistik yoxlayır; hər server action və admin səhifəsi
  sessiyanı yenidən yoxlayır (DAL). Giriş cəhdlərinə sadə limit (IP üzrə 5/15 dəq, yaddaşda).
- **Şəkil yükləmə:** Vercel-də daimi disk yoxdur → **Vercel Blob**. Köhnə şəkillər `public/media/`-da statik qalır;
  yeni yüklənənlər Blob URL-i kimi saxlanır. Lokal dev-də `BLOB_READ_WRITE_TOKEN` yoxdursa `public/uploads/`-a yazılır.
  Yalnız jpg/png/webp, maks. 5 MB.
- **Forma:** server action → zod validasiya → `Submission` yazılır. Spam: honeypot sahəsi + IP üzrə limit. WhatsApp fallback-i
  qalır (forma işləməsə göstərilir).
- **Slug-lar:** `azSlug` + `uniqueSlug` (mövcud `lib/slug.ts`), admin slug-u əl ilə dəyişə bilər; unikal index DB-də.
- **Lokal mühit:** Docker-də Postgres (`docker-compose.yml`), `.env.example`. Testlər: Vitest (saf funksiyalar + ayrıca test DB ilə
  data qatı), Playwright e2e (admin giriş → yazı əlavə et → saytda görünür).
- **Deploy:** Vercel (GitHub repo-ya bağlı), Neon DB. Hesabların açılması və env dəyişənlərinin daxil edilməsi istifadəçinin
  əməliyyatıdır — Claude addımları yazır, gizli açarları görmür.

## Mövcud işə təsiri

- PR #11–#18 olduğu kimi qalır (frontend). Statik export-dan server rejiminə keçid ayrıca issue-dur.
- Plan tapşırıqları #9 (formalar) və #10 (e2e + GitHub Pages deploy) yenidən yazılır: forma DB-yə, deploy Vercel-ə.

## Builder-in öhdəsinə qalanlar

Admin UI-nin dəqiq görünüşü (sadə, saytın rəngləri ilə), cədvəl/forma komponentləri, pagination (lazım olsa), toast mesajları,
seed skriptinin idempotentliyi (upsert by slug).
