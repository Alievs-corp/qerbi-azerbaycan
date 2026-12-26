import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const base = { name: "Aysel Məmmədova", phone: "050 123 45 67", kind: "Foto" as const, description: "Babamın Göyçədəki evinin fotosu." };
const CHAT = "https://wa.me/994502282931";
const text = (url: string) => decodeURIComponent(url.split("?text=")[1]);

describe("buildWhatsAppUrl", () => {
  it("opens a chat with the project's number", () => {
    expect(buildWhatsAppUrl(base, CHAT)).toMatch(/^https:\/\/wa\.me\/994502282931\?text=/);
  });
  it("lists the filled fields, one per line, keeping Azerbaijani letters", () => {
    expect(text(buildWhatsAppUrl({ ...base, place: "Göyçə, Ağkilsə", link: "https://drive.google.com/x", youtube: "https://youtu.be/aaaaaaaaaaa" }, CHAT))).toBe(
      "Ad: Aysel Məmmədova\nTelefon: 050 123 45 67\nNöv: Foto\nYer: Göyçə, Ağkilsə\nTəsvir: Babamın Göyçədəki evinin fotosu.\nLink: https://drive.google.com/x\nYouTube: https://youtu.be/aaaaaaaaaaa",
    );
  });
  it("leaves out empty optional fields", () => {
    const t = text(buildWhatsAppUrl({ ...base, email: "", link: "  " }, CHAT));
    expect(t).not.toContain("Link:");
    expect(t).not.toContain("E-poçt:");
    expect(t).not.toContain("Yer:");
  });
});
