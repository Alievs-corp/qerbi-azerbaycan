# Serverdə yerləşdirmə: Hetzner + Coolify

Sayt Coolify-da **Docker Compose** tətbiqi kimi işləyir (`docker-compose.prod.yml`): `app` (Next.js), `db` (PostgreSQL 17) və `db-backup` (gündəlik `pg_dump`, 14 gün saxlanılır). `main`-ə hər push yeni versiyanı yerləşdirir.

- Parollar Coolify-da yaranır (`SERVICE_PASSWORD_*`). Admin girişi: istifadəçi adı `admin`, parol `SERVICE_PASSWORD_ADMIN`.
- Əl ilə yalnız `S3_ACCESS_KEY` və `S3_SECRET_KEY` yazılır (Hetzner Object Storage). Admin paneldən yüklənən şəkillər gizli `qerbi-azerbaycan` bucket-inə düşür və sayt onları `/uploads/...` ünvanında verir. "Material göndər" formasından gələn fayllar həmin bucket-də `submissions/` altındadır və yalnız admin paneldən açılır. Adminin yüklədiyi videolar da oradadır, amma sayt onları `/videos/...` ünvanında hamıya verir.
- Konteyner açılanda miqrasiyalar tətbiq olunur. Baza boşdursa, `content/` qovluğundakı məzmun yüklənir; dolu bazaya toxunulmur.
- İctimai səhifələr hər sorğuda bazadan qurulur, ona görə image bazasız yığılır.
