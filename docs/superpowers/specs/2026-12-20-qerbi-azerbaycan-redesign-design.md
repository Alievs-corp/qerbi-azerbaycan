# Qərbi Azərbaycan portalı: yeni dizayn (design doc)

Tarix: 2026-12-20 · Repo: https://github.com/Diana19ph/qerbi-azerbaycan

## Niyyət

https://qerbiazerbaycan.az/ (Qərbi Azərbaycanın tarixi, mədəni irsi və yaddaşı üzrə rəqəmsal portal) yenidən qurulur.
Məzmun köhnə saytdan götürülür; dizayn tamamilə yenidir. Köhnə saytın problemləri: hər səhifədə fərqli menyu,
"Tariximiz" əslində xəbər lentidir, "Haqqımızda"da boş `_______` sahələri, "Əlaqə"də yalnız telefon, `meqsed.php` 404 verir,
bir neçə bölmə boşdur ("hazırlanır").

## Məqsədlər

- Köhnə saytdakı bütün real məzmunu köçürmək: 16 mahal, ~35 şəxsiyyət (bioqrafiya + şəkil), ~30 xəbər/məqalə
  (tarix, şəkil, tam mətn), mədəni irs materialları, "Layihə haqqında", "Haqqımızda", "Mənbələr", "Əlaqə" mətnləri.
- Bütün səhifələrdə eyni menyu və footer; mobil uyğunluq.
- Nümunə stil (istifadəçinin göndərdiyi Pinterest referensi): kinematoqrafik tam ekran landşaft fotoları; açıq sarı/krem
  böyük serif başlıqlar, düz böyük hərflərlə bəzəkli kursiv hərflərin qarışığı; tünd yaşıl / firuzəyi fon; krem kağız
  bölmələr; "bilet" formalı etiket və düymələr; nömrələnmiş kartlar (01, 02…); kiçik sans-serif mətn.
- Ana səhifədə referensdəki dağ yolu ideyası: tarixi hadisələrin "yol" timeline-ı.

## Non-goals (bu mərhələdə yox)

- Admin paneli, istifadəçi girişi, verilənlər bazası (sonrakı mərhələ: Spring Boot backend ola bilər).
- Çoxdillilik (yalnız Azərbaycan dili).
- Yeni məzmun yazmaq: mətnlər köhnə saytdan olduğu kimi götürülür (yalnız formatlama).

## Anti-goals

- Azərbaycan hərfləri (ə, ğ, ı, ö, ş, ç, ü, İ) hər hansı başlıqda "tofu" (□) və ya fallback şriftlə görünsə — uğursuzluqdur.
- Referensin hərfi surəti (eyni mətnlər, şəkillər, kompozisiya) — yox; yalnız stil dili götürülür.

## Məhdudiyyətlər

- Public GitHub repo; pulsuz hosting.
- Boş qalan bölmələr (Xəritələr, Sənədlər, Araşdırmalar, Foto-video, Xatirələr) köhnə saytda da boşdur: onlar üçün
  "material göndərin" çağırışlı dizaynlı səhifə olur, saxta məzmun uydurulmur.
- "Haqqımızda"da boş adlar üçün görünən placeholder qalır (istifadəçi sonra real adları verəcək).

## Yanaşmalar

1. **Statik sayt: Next.js (App Router, `output: 'export'`) + Tailwind, məzmun JSON fayllarında** — seçildi.
   Tez hazırlanır, pulsuz host olunur (GitHub Pages), sonradan backend-ə keçid asandır (JSON → API).
2. Spring Boot + PostgreSQL + admin paneli əvvəldən — iş ~2 dəfə çox; admin lazım olduğu təsdiqlənməyib.
3. Sadə HTML/CSS (framework-süz) — 100+ detal səhifəsi üçün şablon təkrarı çox olur, uyğun deyil.

İstifadəçi admin sualına cavab vermədi; statik variant Claude-un qərarıdır və istifadəçiyə deyilib, etiraz gəlmədi.

## Necə qurulur (Claude-un qərarları)

- **Məzmunun köçürülməsi:** `scripts/scrape.mjs` (Node, asılılıqsız və ya minimal) köhnə saytdan siyahı və detal
  səhifələrini (`news-detail.php?slug=…`, `pages/sexsiyyetler.php?id=…`, `pages/mahallar.php?region=…`,
  `pages/medeni-irs.php?id=…`) oxuyub `content/*.json` yaradır, şəkilləri `public/media/` qovluğuna endirir.
  Skript bir dəfə işlədilir, nəticə repoya commit olunur.
- **Səhifələr (URL-lər):** `/`, `/tariximiz`, `/meqaleler/[slug]`, `/mahallar`, `/mahallar/[slug]`, `/sexsiyyetler`,
  `/sexsiyyetler/[slug]`, `/medeni-irs`, `/xeriteler`, `/senedler`, `/arasdirmalar`,
  `/foto-video`, `/xatireler`, `/layihe-haqqinda`, `/haqqimizda`, `/meqsed` (Layihə haqqındakı istiqamətlərdən),
  `/menbeler`, `/material-gonder`, `/elaqe`.
- **Menyu:** yuxarıda qısa menyu (Tariximiz, Mahallar, Şəxsiyyətlər, Mədəni irs, Arxiv ▾, Layihə ▾, Material göndər)
  + mobil üçün tam ekran menyu.
- **Şriftlər:** başlıq üçün yüksək kontrastlı serif (məs. Playfair Display / Cormorant), vurğu üçün kursiv/swash,
  mətn üçün sans (məs. Manrope / Inter). Seçimdən əvvəl hər şriftdə `ə Ə ğ Ğ ı İ ş Ş ç Ç ö Ö ü Ü` qlifləri yoxlanılır;
  bəzəkli kursivdə `Ə/ə` yoxdursa, o şrift yalnız həmin hərfləri olmayan sözlərdə vurğu kimi işlədilir.
- **Rənglər:** tünd yaşıl `#0f2a26`, firuzəyi `#1d4a47`, krem `#f5f0e1`, açıq sarı vurğu `#f3eea0`, mətn `#1b1b17`.
- **Məqalələrin bölgüsü (Claude-un qərarı):** bütün xəbər/məqalələr bir kolleksiyadır (`content/articles.json`), hər
  birinin `category` sahəsi var: köhnə saytda `tarix.php` siyahısındakılar → `tarix`, `medeni-irs.php` siyahısındakılar →
  `medeni-irs` (hər ikisində olan → hər iki kateqoriya). `/tariximiz` və `/medeni-irs` öz kateqoriyalarını göstərir,
  detal səhifəsi `/meqaleler/[slug]` ortaqdır, ana səhifədəki "Son yeniliklər" ən son 6 məqaləni göstərir.
- **Fotolar (Claude-un qərarı):** əvvəlcə köhnə saytın şəkilləri; hero/landşaft üçün çatmayanlar Unsplash/Wikimedia-dan
  ümumi dağ/kənd landşaftları (lisenziya ilə uyğun). Saytda bu fotolar üçün yer adı yazan caption göstərilmir;
  `content/credits.json`-da yalnız müəllif, mənbə və lisenziya saxlanılır (footer-da "Foto mənbələri" linki).
- **Formalar ("Material göndər", "Əlaqə") — istifadəçinin qərarı: yalnız mətn + link, fayl yükləmə yoxdur.**
  Sahələr: ad, telefon, e-poçt (könüllü), material növü, mahal/kənd, təsvir, fayl linki (Google Drive və s.).
  Statik saytda server yoxdur; forma `NEXT_PUBLIC_FORM_ENDPOINT` (məs. Formspree) varsa ora POST edir. Hədəf e-poçt
  hələ məlum deyil, ona görə endpoint yoxdursa forma doldurulmuş mətni WhatsApp linki ilə (`wa.me/994502282931`)
  göndərməyi təklif edir və telefonu göstərir.
- **Deploy — istifadəçinin qərarı: hələlik demo.** GitHub Actions → GitHub Pages
  (`https://diana19ph.github.io/qerbi-azerbaycan/`, `basePath: /qerbi-azerbaycan`, env ilə dəyişdirilə bilən ki,
  sonra domenə köçmək asan olsun). Köhnə `.php` linklərinin yönləndirilməsi bu mərhələdə yoxdur.
  Scrape bir dəfəlikdir, amma skript təkrar işlədilə bilər (eyni nəticəni üstünə yazır).
- **Timeline məlumatı:** ana səhifədəki "yol" timeline-ı mövcud məqalələrin başlıqlarına əsaslanır (İrəvan xanlığı,
  XVIII əsr İrəvan, maarifçilik, mətbuat, teatr) — uydurulmuş tarix/fakt yazılmır; hər nöqtə məqaləyə link verir.

## Builder-in öhdəsinə qalanlar

Komponent strukturu, animasiyalar (yüngül, `prefers-reduced-motion` nəzərə alınaraq), dəqiq spacing, kart variantları,
404 səhifəsi, SEO meta, axtarış (mahallar siyahısında client-side filter).
