# Qərbi Azərbaycan

Qərbi Azərbaycanın tarixi, mədəni irsi və yaddaşına həsr olunmuş rəqəmsal portalın yeni versiyası. Məzmun https://qerbiazerbaycan.az/ saytından götürülüb, dizayn yenidən hazırlanıb.

Stack: Next.js 16 (App Router), PostgreSQL + Prisma 7, Tailwind CSS 4. Admin paneli `/admin/` ünvanındadır.

## Lokal işə salmaq

Lazım olanlar: Node 24 və Docker Desktop.

```bash
npm install
cp .env.example .env                 # dəyərləri doldurun (faylın içindəki şərhlərə baxın)
npx tsx scripts/hash-password.ts "şifrə"  # .env üçün ADMIN_PASSWORD_HASH sətrini verir
docker compose up -d                 # Postgres, port 5434
npx prisma migrate deploy && npx prisma db seed
npm run dev
```

## Testlər

| Əmr | Nəyi yoxlayır |
|---|---|
| `npm test` | komponentlər və funksiyalar (Vitest) |
| `npm run test:db` | baza ilə işləyən hissələr; `DATABASE_URL_TEST` lazımdır |
| `npm run test:e2e` | brauzer testləri (Playwright): bütün səhifələr, şəkillər, Azərbaycan hərfləri, telefon görünüşü, admin girişi, məqalə yaratmaq və silmək, müraciət göndərmək |

E2E testlər test bazasını (`DATABASE_URL_TEST`) yeniləyir, məzmunla doldurur, saytı `.next-e2e` qovluğuna build edir və 4173 portunda işə salır. Ona görə işləyən lokal serverə toxunmurlar.

Bu yoxlamaların hamısı (lint və tiplərlə birlikdə) hər PR-da və `main`-ə push olunanda GitHub Actions-da işləyir: `.github/workflows/ci.yml`.

## İnternetə çıxarmaq

Hetzner + Coolify: [docs/deploy-hetzner.md](docs/deploy-hetzner.md). Vercel + Neon variantı: [docs/deploy.md](docs/deploy.md).

## Köhnə saytdan məzmun

`npm run scrape` köhnə saytı yenidən oxuyur, nəticəni `content/` qovluğuna yazır, şəkilləri isə `public/media/` qovluğuna yükləyir. `npx prisma db seed` bu məzmunu bazaya köçürür.
