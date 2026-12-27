import type { ReactNode } from "react";
import { tallAt, wideAt } from "@/lib/ads";
import { AdBanner } from "./AdBanner";
import { WithSideAd } from "./WithSideAd";

/** The part of a page under its cover, with the page's ads: a wide one above it and a tall one beside it. `page` is listed in lib/ads.ts. */
export function PageAds({ page, children }: { page: string; children: ReactNode }) {
  return (
    <>
      <AdBanner place={wideAt(page)} />
      <WithSideAd place={tallAt(page)}>{children}</WithSideAd>
    </>
  );
}
