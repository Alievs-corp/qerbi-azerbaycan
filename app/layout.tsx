import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});
// Manrope has no capital Ə; Plus Jakarta Sans has every Azerbaijani letter.
const sans = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-sans-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Qərbi Azərbaycan — tariximiz, yaddaşımız, irsimiz", template: "%s | Qərbi Azərbaycan" },
  description: "Qərbi Azərbaycanın tarixi, mahalları, kəndləri, görkəmli şəxsiyyətləri və mədəni irsi haqqında rəqəmsal arxiv.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="az" className={`${cormorant.variable} ${sans.variable}`}>
      <body className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-wine-deep">
          Məzmuna keç
        </a>
        {children}
      </body>
    </html>
  );
}
