# Videolar: dizayn

**Məqsəd.** Admin Qərbi Azərbaycandan olan videoları koda toxunmadan əlavə etsin, qonaq onları saytda izləsin.

## Yanaşmalar
- **YouTube linki (seçildi, 2026-12-24).** Yaddaş və trafik xərci yoxdur, keyfiyyəti YouTube şəbəkəyə uyğunlaşdırır. Fayl əvvəlcə YouTube-a qoyulmalıdır.
- **Birbaşa fayl.** YouTube lazım deyil, amma böyük yükləmə, çevirmə və server xərci tələb edir.

## Nə qurulur
- `/admin/videolar/`: əlavə et, redaktə et, sil. Sahələr: YouTube linki, başlıq, qısa təsvir və yer (son ikisi istəyə görə).
- Səhv link və artıq əlavə olunmuş video formada bildirilir.
- `/foto-video/`: kartlar, ən yenisi əvvəldə. Pleyer yalnız karta basanda yüklənir, video səhifədə oynayır.
- Ana səhifə: "Son yeniliklər"dən əvvəl son 3 video və "Bütün videolar →".
- Video yoxdursa: ana səhifədə hissə görünmür, `/foto-video/` əvvəlki kimi qalır.

## Qurulmur
Fayl yükləmə, geri götürülmüş "YouTube TV" bölməsi, hər video üçün ayrı səhifə.

## Texniki qərarlar
- Bazada linkin özü yox, 11 simvollu video kodu saxlanır; pleyer və şəkil ünvanı ondan qurulur.
- Pleyer `youtube-nocookie.com`-dan açılır.
