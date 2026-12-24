# Material formasında fayl yükləmə — dizayn

**Niyə:** insanlar (çox vaxt yaşlı, telefondan) əllərindəki videonu və ya şəkli birbaşa göndərə bilsin. Əvvəlki "yalnız link" qərarını əvəz edir (istifadəçi, 2026-12-24).

## Nə olacaq
- Yeni material növü: **Video**. Yan paneldə də görünür.
- `/material-gonder/` formasında fayl sahəsi: seçmək və ya atmaq, faiz, silmək. Məcburi deyil. Əlaqə səhifəsindəki formada yoxdur.
- Ən çox 5 fayl. Video 200 MB, qalanı 20 MB.

| Növ | Fayllar |
|---|---|
| Foto | JPG, PNG, WEBP, HEIC |
| Video | MP4, MOV, WEBM |
| Sənəd, Araşdırma, Xəritə | PDF, DOC, DOCX, şəkil |
| Xatirə, Digər | hamısı |

- Fayllar gizlidir: yalnız admin müraciət səhifəsində görür (şəkil, video) və ya endirir.
- Tip faylın ilk baytlarından təyin olunur. Bir ünvandan saatda 25 fayl.
- Müraciət silinəndə faylları silinir. Göndərilməmiş fayllar 24 saatdan sonra, növbəti yükləmə başlayanda təmizlənir.

## Yanaşmalar
1. **Hissə-hissə saytın serverindən gizli yaddaşa (seçildi).** Böyük fayl bir sorğunun vaxt limitinə düşmür, qırılan hissə təkrarlanır, lokalda da eyni işləyir.
2. Brauzerdən birbaşa S3-ə: server yüklənmir, amma bucket üçün CORS və lokal üçün ayrı yol lazımdır.
3. Forma ilə birlikdə (server action): 4.5 MB limiti var, videoya yaramır.

## Mənim qərarlarım
- Hissə 8 MB (S3 minimumu 5 MB). Hetzner/S3 və lokal disk dəstəklənir; Vercel Blob yox.
- Göndərilməmiş fayllar cəmi 20 GB-ı keçsə, yeni yükləmə müvəqqəti rədd edilir (yaddaşı qəsdən doldurmağa qarşı).

## Olmayacaq
Virus yoxlaması, video çevirmə, avtomatik dərc, səhifə yenilənəndən sonra yükləməyə davam.
