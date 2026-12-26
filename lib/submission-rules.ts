// Shared by the public form, its validation and the admin inbox.
export const KINDS = ["Foto", "Video", "Sənəd", "Xatirə", "Araşdırma", "Xəritə", "Digər"] as const;
export type Kind = (typeof KINDS)[number];

export const STATUSES = { yeni: "Yeni", oxundu: "Oxundu", derc_edildi: "Dərc edildi", redd_edildi: "Rədd edildi" } as const;
export type Status = keyof typeof STATUSES;
export const isStatus = (s: string): s is Status => Object.hasOwn(STATUSES, s);

export type SubmitFormData = {
  name: string; phone: string; email?: string; kind: Kind; place?: string; description: string; link?: string; youtube?: string;
};
