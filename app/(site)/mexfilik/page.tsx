import type { Metadata } from "next";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { Prose } from "@/components/Prose";
import { getContact } from "@/lib/content";
import { staticMeta } from "@/lib/seo";
import type { Block } from "@/lib/types";

export const metadata: Metadata = staticMeta("/mexfilik/", "Məxfilik");

const h2 = (text: string): Block => ({ type: "h2", text });
const p = (text: string): Block => ({ type: "p", text });
const li = (text: string): Block => ({ type: "li", text });

/** Says what the site really stores. Whoever changes the form, cookies, backups or hosting should update it. */
const BLOCKS: Block[] = [
  h2("Formanı dolduranda"),
  p("«Material göndər» və «Əlaqə» formalarından bizə bunlar gəlir:"),
  li("adınız və telefonunuz, yazmısınızsa, e-poçtunuz"),
  li("material haqqında yazdıqlarınız, kəndin və ya mahalın adı, YouTube linki və ya başqa link"),
  li("əlavə etdiyiniz fayllar"),
  li("IP ünvanınız: formadan sui-istifadənin qarşısını almaq üçün"),
  p("Bu məlumatlardan materialı yoxlamaq və sizinlə əlaqə saxlamaq üçün istifadə edirik. Onları yalnız saytı idarə edənlər görür. Materialı dərc etməzdən əvvəl sizinlə əlaqə saxlayırıq."),
  p("Faylı əlavə edib formanı göndərməsəniz, həmin fayl sonradan avtomatik silinir."),
  h2("Harada saxlanılır"),
  p("Məlumatlar və fayllar Hetzner şirkətinin serverlərində saxlanılır. Bazanın ehtiyat nüsxələri təxminən 14 gün qalır."),
  h2("Sayta baxanda"),
  p("Saytda tərəfdaşların reklamı ola bilər. Bəzi reklamlar YouTube, TikTok, Instagram və ya Facebook videosudur. Belə reklam ekrana çıxanda video həmin xidmətdən yüklənir: o, IP ünvanınızı görür və öz qaydalarına uyğun kuki saxlaya bilər. Qalan reklamlar bizim öz serverimizdən gəlir və haqqınızda məlumat toplamır. Saytda kənar statistika xidməti yoxdur."),
  p("Gündəlik ziyarətçiləri saymaq üçün brauzerinizdə bir günlük kuki saxlanılır. Orada yalnız son ziyarətin tarixi olur, bizdə isə yalnız ümumi say qalır."),
  p("Saytdakı YouTube, WhatsApp və ya reklam linkini açanda həmin saytın öz qaydaları tətbiq olunur."),
];

export default async function Page() {
  const contact = await getContact();
  return (
    <>
      <PageHero title="Məxfilik" image="/media/landscapes/hero-3.jpg" lead="Bizə yazanda və sayta baxanda hansı məlumatların saxlanıldığı haqqında." />
      <PageAds page="/mexfilik/">
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        <Prose className="max-w-[68ch] text-[1.1rem] leading-[1.8]" blocks={[
          ...BLOCKS,
          h2("Məlumatınızı silmək"),
          p(`Göndərdiyiniz məlumatı düzəltmək və ya silmək istəyirsinizsə, bizə müraciət edin: ${[contact.phone.replaceAll(" ", "\u00a0"), contact.email].filter(Boolean).join(", ")}.`),
        ]} />
      </section>
      </PageAds>
    </>
  );
}
