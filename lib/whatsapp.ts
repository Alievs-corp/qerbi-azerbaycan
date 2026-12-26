import type { SubmitFormData } from "./submission-rules";

/** The project's WhatsApp chat (`chatUrl`), pre-filled with the form's non-empty fields. */
export function buildWhatsAppUrl(d: SubmitFormData, chatUrl: string): string {
  const lines: [string, string | undefined][] = [
    ["Ad", d.name], ["Telefon", d.phone], ["E-poçt", d.email], ["Növ", d.kind], ["Yer", d.place], ["Təsvir", d.description], ["Link", d.link], ["YouTube", d.youtube],
  ];
  const text = lines.filter(([, v]) => v?.trim()).map(([k, v]) => `${k}: ${v!.trim()}`).join("\n");
  return `${chatUrl}?text=${encodeURIComponent(text)}`;
}
