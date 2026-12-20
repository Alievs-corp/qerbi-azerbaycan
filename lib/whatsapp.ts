import { PHONE } from "./nav";
import type { SubmitFormData } from "./submission-rules";

/** A WhatsApp chat with the project's number, pre-filled with the form's non-empty fields. */
export function buildWhatsAppUrl(d: SubmitFormData): string {
  const lines: [string, string | undefined][] = [
    ["Ad", d.name], ["Telefon", d.phone], ["E-poçt", d.email], ["Növ", d.kind], ["Yer", d.place], ["Təsvir", d.description], ["Link", d.link],
  ];
  const text = lines.filter(([, v]) => v?.trim()).map(([k, v]) => `${k}: ${v!.trim()}`).join("\n");
  return `${PHONE.whatsapp}?text=${encodeURIComponent(text)}`;
}
