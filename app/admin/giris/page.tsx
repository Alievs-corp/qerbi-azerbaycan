import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Admin girişi", robots: { index: false } };

export default function Page() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-pine px-5 text-paper">
      <div className="w-full max-w-sm">
        <p className="font-display text-3xl">Qərbi <em>Azərbaycan</em></p>
        <h1 className="mt-2 text-paper/70">İdarəetmə panelinə giriş</h1>
        <LoginForm />
      </div>
    </main>
  );
}
