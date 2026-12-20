import { DisplayTitle } from "@/components/DisplayTitle";
import { TicketButton } from "@/components/TicketButton";

export default function NotFound() {
  return (
    <section className="bg-pine px-5 pb-24 pt-44 text-paper md:px-10">
      <div className="mx-auto max-w-7xl">
        <DisplayTitle as="h1" text="Səhifə tapılmadı" />
        <p className="mt-6 max-w-lg text-paper/80">Bu ünvanda səhifə yoxdur. Ola bilər ki, link köhnə saytdandır və ya səhv yazılıb.</p>
        <TicketButton href="/" className="mt-8">Ana səhifəyə qayıt</TicketButton>
      </div>
    </section>
  );
}
