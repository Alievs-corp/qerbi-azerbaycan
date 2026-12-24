# Fotolar: dizayn

**Məqsəd.** Admin videolarla yanaşı ayrıca fotolar da əlavə etsin, «Foto və video» səhifəsi adına uyğun olsun.

## Yanaşmalar
- **Ayrıca foto (seçildi, 2026-12-24).** Hər şəklin öz başlığı, yeri və təsviri var. Çox şəkil bir-bir əlavə olunur.
- **Albom.** Bir başlıq altında bir neçə şəkil: tez yüklənir, amma şəkillərin ayrıca izahı olmur.

## Nə qurulur
- Admin menyusunda «Videolar» → «Foto və video»; səhifədə «Yeni foto» və «Yeni video» düymələri, iki siyahı.
- Foto: əlavə et, redaktə et, sil. Şəkil və başlıq məcburidir, yer və qısa təsvir istəyə görə.
- `/foto-video/`: əvvəl fotolar, sonra videolar, ən yenisi öndə. Fotoya basanda tam ölçüdə açılır. Boş hissənin başlığı görünmür.

## Qurulmur
Albom, ana səhifədə fotolar, mövcud videoların dəyişdirilməsi.

## Texniki qərarlar
- Ayrıca `Photo` cədvəli; yükləmə məqalələrdəki `ImageField` ilə.
- Foto məqalə qalereyasındakı kimi yeni pəncərədə açılır.
- Foto formaları `/admin/videolar/foto/` altındadır ki, menyuda bölmə seçili qalsın.
