# Video faylı yükləmək: dizayn

**Məqsəd.** Admin videonu YouTube-a qoymadan birbaşa sayta əlavə etsin. «Yalnız YouTube linki» qərarını genişləndirir (istifadəçi, 2026-12-24).

## Yanaşmalar
1. **Fayl saytın öz yaddaşına (seçildi).** «Material göndər» formasının hissə-hissə yükləməsi təkrar işlədilir. Server yaddaşı və trafiki işlənir.
2. Paneldən avtomatik YouTube-a: Google hesabı və icazələri lazımdır.

## Nə qurulur
- «Yeni video»: «Fayl yüklə» (əvvəlcədən seçili) və ya «YouTube linki». Biri kifayətdir. Köhnə videolar dəyişmir.
- MP4, MOV, WEBM, ən çox 200 MB; faiz görünür, qırılan hissə təkrarlanır.
- Üz şəkli videonun ilk kadrlarından brauzerdə götürülür. Brauzer videonu oynada bilmirsə, forma xəbərdarlıq edir, amma saxlamağa icazə verir.
- Saytda YouTube videoları ilə bir siyahıda; fayl yalnız basanda yüklənir, irəli-geri çəkmək olur. Açılmırsa, yükləmə linki göstərilir.
- Video silinəndə və ya faylı dəyişəndə köhnə fayl da silinir.

## Qurulmur
Video çevirmə, altyazı, üz şəklini əl ilə seçmək.

## Texniki qərarlar
- `Video.fileId` → `SubmissionFile`; `youtubeId` boş ola bilər. İkisindən tam biri olmalıdır (bazada CHECK).
- `/videos/<fayl id>/` yalnız dərc olunmuş videonun faylını verir. Müraciət faylları gizli qalır.
