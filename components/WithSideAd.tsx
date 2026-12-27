import type { ReactNode } from "react";
import { getAd } from "@/lib/content";
import { AdMedia } from "./AdMedia";

/** Content with a tall ad in a column on its right; below it on narrow screens. Without an ad the content is left as it is. */
export async function WithSideAd({ place, children }: { place: string; children: ReactNode }) {
  const ad = await getAd(place);
  if (!ad) return <>{children}</>;
  return (
    <div className="yan-yer mx-auto max-w-[95rem] xl:grid xl:grid-cols-[minmax(0,1fr)_19.5rem]">
      <div className="min-w-0">{children}</div>
      <aside aria-labelledby={`yer-${place}`} className="px-5 pb-16 md:px-10 xl:py-16 xl:pl-0">
        <span id={`yer-${place}`} className="sr-only">Reklam</span>
        <div className="mx-auto max-w-[17rem] xl:sticky xl:top-28"><AdMedia key={ad.id} ad={ad} shape="tall" /></div>
      </aside>
    </div>
  );
}
