import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="site min-h-dvh">
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
