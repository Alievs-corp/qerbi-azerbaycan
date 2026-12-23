import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getContact } from "@/lib/content";
import { NavProgress } from "@/components/NavProgress";

export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="site min-h-dvh">
      <NavProgress />
      <Header contact={await getContact()} />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
