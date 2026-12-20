import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Qərbi Azərbaycan — tariximiz, yaddaşımız, irsimiz", template: "%s | Qərbi Azərbaycan" },
  description: "Qərbi Azərbaycanın tarixi, mahalları, kəndləri, görkəmli şəxsiyyətləri və mədəni irsi haqqında rəqəmsal arxiv.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="az" className={`${manrope.variable}`}>
      <body className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-zeferan focus:px-4 focus:py-2 focus:text-ink">
          Məzmuna keç
        </a>
        {children}
      </body>
    </html>
  );
}
