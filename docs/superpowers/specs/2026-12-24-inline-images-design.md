# Mətnin içində şəkil: dizayn

**Məqsəd.** Admin məqalədə şəkli istədiyi iki paraqrafın arasına qoya bilsin. İndiyə qədər əlavə şəkillər yalnız mətnin altında çıxırdı.

## Yanaşmalar
- **Mətndə bir sətir (seçildi, 2026-12-24).** `![izah](ünvan)`. Mövcud `## ` və `- ` işarələri kimidir, baza dəyişmir.
- **Vizual redaktor.** Daha rahatdır, amma yeni asılılıq və bütün köhnə mətnlərin yoxlanması deməkdir.
- **Qalereyadakı şəklə "neçənci paraqrafdan sonra" nömrəsi.** Mətn dəyişəndə yerlər sürüşür.

## Nə qurulur
- "Mətn" sahəsinin üstündə "Mətnə şəkil qoy" düyməsi: şəkil yüklənir, sətir kursorun yerinə düşür, kursor izahın yerində qalır. Mətnə hələ toxunulmayıbsa, sətir sona düşür.
- Saytda şəkil həmin yerdə, mətnin enində, kəsilmədən görünür; izah varsa, altında yazılır.
- Ünvan yalnız `/media/`, `/uploads/` və ya `https://` ola bilər; əks halda formada xəta çıxır.
- Mətnin altındakı qalereya olduğu kimi qalır.

## Texniki qərarlar
- Yeni blok: `{ type: "img", src, text }`, `text` izahdır. `body` onsuz da JSON-dur, miqrasiya lazım deyil.
- Şəkil sətri boş sətirlə ayrılmasa da ayrıca blokdur. Şəkil sətrinə oxşayan adi paraqraf `\` ilə yazılır.
- Axtarış təsvirinə (meta description) izahlar düşmür.
