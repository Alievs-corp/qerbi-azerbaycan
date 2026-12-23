# Saytı internetə çıxarmaq: Vercel + Neon

Sayt **Vercel**-də işləyir. Məlumat bazası **Neon**-dadır (PostgreSQL), admin paneldən yüklənən şəkillər isə **Vercel Blob**-da saxlanılır. Üç xidmətin hamısının pulsuz planı bu sayt üçün kifayətdir.

Hesabları siz açırsınız, şifrə və açarları da siz daxil edirsiniz. Onları heç kimə göndərməyin və repoya yazmayın.

---

## 1. Neon: məlumat bazası

1. https://neon.tech saytında GitHub hesabınızla qeydiyyatdan keçin.
2. **New project** düyməsini basın:
   - **Name:** `qerbi-azerbaycan`
   - **Region:** Frankfurt (`eu-central-1`), Azərbaycana ən yaxın bölgədir.
3. Layihə açılanda **Connect** düyməsini basın.
   - **Connection pooling** düyməsini söndürün. Bu sayt üçün birbaşa bağlantı kifayətdir, bazanı yeniləmək üçün də o lazımdır.
   - Görünən sətri kopyalayın. Bu sizin `DATABASE_URL`-inizdir. Təxminən belə görünür:
     ```
     postgresql://neondb_owner:...@ep-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
     ```

## 2. Bazaya köhnə saytın məzmununu yükləmək (bir dəfə)

Öz kompüterinizdə, layihə qovluğunda PowerShell açın və bu əmrləri işlədin. Dırnaq içinə Neon-dan kopyaladığınız sətri qoyun:

```powershell
$env:DATABASE_URL = "postgresql://...neon.tech/neondb?sslmode=require"
npx prisma migrate deploy
npx prisma db seed
Remove-Item Env:DATABASE_URL
```

- `migrate deploy` cədvəlləri yaradır.
- `db seed` köhnə saytdan götürülmüş məqalələri, şəxsiyyətləri, mahalları və kəndləri yükləyir. Onu təkrar işlətmək təhlükəsizdir: eyni məqalələri ikinci dəfə əlavə etmir, yeniləyir.

## 3. Admin şifrəsi və gizli açar

Ən azı 10 simvoldan ibarət şifrə seçin və heşini alın:

```powershell
npx tsx scripts/hash-password.ts "sizin-şifrəniz"
```

Əmr iki sətir çap edir. Vercel üçün **birinci sətir** lazımdır: `$2b$12$...` ilə başlayan heş, olduğu kimi.

Gizli açar (`SESSION_SECRET`) yaradın:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## 4. Vercel: sayt

1. https://vercel.com saytında GitHub hesabınızla qeydiyyatdan keçin.
2. **Add New → Project** seçin və `Diana19ph/qerbi-azerbaycan` reposunu **Import** edin.
3. **Build and Output Settings** bölməsində **Build Command** sahəsinə bunu yazın:
   ```
   prisma migrate deploy && next build
   ```
   Hər yeni versiyada baza avtomatik yenilənəcək.
4. **Environment Variables** bölməsinə bunları əlavə edin:

   | Ad | Dəyər |
   |---|---|
   | `DATABASE_URL` | Neon-dan kopyaladığınız sətir |
   | `ADMIN_USERNAME` | admin üçün istifadəçi adı, məsələn `admin` |
   | `ADMIN_PASSWORD_HASH` | 3-cü addımdakı heş (`$2b$12$...`), olduğu kimi |
   | `SESSION_SECRET` | 3-cü addımdakı gizli açar |

5. **Deploy** düyməsini basın. Bir-iki dəqiqədən sonra sayt `https://qerbi-azerbaycan-xxxx.vercel.app` kimi bir ünvanda açılacaq.

## 5. Vercel Blob: şəkil yükləmə

Bu addım olmadan admin paneldən şəkil yükləmək işləməyəcək, çünki Vercel serverində fayl saxlamaq olmur.

1. Vercel-də layihənizi açın, **Storage → Create Database → Blob** seçin.
   - **Name:** `qerbi-sekiller`
2. **Connect to project** düyməsini basın. Vercel `BLOB_READ_WRITE_TOKEN` dəyişənini özü əlavə edəcək.
3. **Deployments** bölməsində son versiyanın yanında **⋯ → Redeploy** seçin.

## 6. Yoxlama

- Ana səhifə, Tariximiz, Mahallar və bir məqalə açılır.
- `/admin/` ünvanı giriş səhifəsinə aparır. 4-cü addımdakı istifadəçi adı və şifrə ilə daxil olmaq mümkündür.
- Admin paneldə məqaləyə şəkil yükləmək olur.
- "Material göndər" formasından göndərilən müraciət admin paneldə **Müraciətlər** bölməsində görünür.

## 7. Domen (sonra)

`qerbiazerbaycan.az` domenini qoşmağa hazır olanda:

1. Vercel-də **Settings → Domains** bölməsinə `qerbiazerbaycan.az` yazın.
2. Vercel-in göstərdiyi DNS qeydlərini domeni aldığınız yerdə daxil edin.
3. **Environment Variables** bölməsinə `SITE_URL` = `https://qerbiazerbaycan.az` əlavə edib **Redeploy** edin: paylaşım şəkli və `sitemap.xml` bu ünvanı göstərəcək.
4. Köhnə saytın `.php` linklərinin yeni səhifələrə yönləndirilməsini o zaman əlavə edərik.

---

## Problemlər

- **Admin girişi "şifrə yanlışdır" deyir.** Vercel-də `ADMIN_PASSWORD_HASH` dəyərini yoxlayın. O, `$2b$12$` ilə başlamalıdır, `\$` olmamalıdır. `\$` yalnız lokal `.env` faylında yazılır.
- **Şəkil yükləmək xəta verir.** 5-ci addımı yoxlayın: `BLOB_READ_WRITE_TOKEN` olmalıdır və ondan sonra **Redeploy** edilməlidir.
- **Build `DATABASE_URL is not set` xətası verir.** Dəyişən **Production** mühiti üçün əlavə edilməlidir.
