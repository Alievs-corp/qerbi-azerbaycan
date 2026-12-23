import type { Metadata } from "next";
import { Albert_Sans, Cormorant_Garamond } from "next/font/google";
import { MOTION_SCRIPT, RevealObserver } from "@/components/RevealObserver";
import "./globals.css";

// A geometric grotesk with every Azerbaijani letter (capital Ə included; Manrope, Outfit and Figtree lack it).
const grotesk = Albert_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-grotesk", display: "swap" });
// Only the logo is set in this serif.
const logo = Cormorant_Garamond({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-cormorant", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Qərbi Azərbaycan — tariximiz, yaddaşımız, irsimiz", template: "%s | Qərbi Azərbaycan" },
  description: "Qərbi Azərbaycanın tarixi, mahalları, kəndləri, görkəmli şəxsiyyətləri və mədəni irsi haqqında rəqəmsal arxiv.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: browser extensions alter these tags before React loads.
    <html lang="az" suppressHydrationWarning className={`${grotesk.variable} ${logo.variable}`}>
      <head>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
      </head>
      <body suppressHydrationWarning className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-amber focus:px-4 focus:py-2 focus:text-coal">
          Məzmuna keç
        </a>
        {children}
        <RevealObserver />
      </body>
    </html>
  );
}
