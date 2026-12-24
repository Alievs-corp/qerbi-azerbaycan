import { NO_SOCIALS, type SocialLink, socialLinks, type Socials } from "./social";

/** How to reach the project. Edited in the admin panel (/admin/elaqe/); these values apply until something is saved there. */
export type Contact = { phone: string; whatsapp: string; email: string; address: string } & Socials;
export const DEFAULT_CONTACT: Contact = { phone: "050 228 29 31", whatsapp: "", email: "", address: "", ...NO_SOCIALS };

/** What pages need: the text to show and ready links. */
export type ContactInfo = { phone: string; tel: string; whatsappUrl: string; email: string; address: string; socials: SocialLink[] };

/** 050 228 29 31 → +994502282931. Numbers without a country code are taken as Azerbaijani. */
export function toInternational(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `+994${digits.slice(1)}`;
  if (digits.startsWith("994") && digits.length === 12) return `+${digits}`;
  return digits.length === 9 ? `+994${digits}` : `+${digits}`;
}

export const contactInfo = (c: Contact): ContactInfo => ({
  phone: c.phone,
  tel: toInternational(c.phone),
  whatsappUrl: `https://wa.me/${toInternational(c.whatsapp || c.phone).slice(1)}`,
  email: c.email,
  address: c.address,
  socials: socialLinks(c),
});
