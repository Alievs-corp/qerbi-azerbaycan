import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Admin girişi", robots: { index: false } };

export default function Page() {
  return (
    <main id="main" className="site grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm">
        <p className="text-4xl font-medium uppercase leading-none tracking-tight">Qərbi<br />Azərbaycan</p>
        <h1 className="caps mt-4 text-bone/70">İdarəetmə panelinə giriş</h1>
        <LoginForm />
      </div>
    </main>
  );
}
