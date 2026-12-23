import { describe, expect, it } from "vitest";
import { contactInfo, DEFAULT_CONTACT, toInternational } from "@/lib/contact";

describe("contact details", () => {
  it("makes a dialable number out of the usual ways to write one", () => {
    for (const s of ["050 228 29 31", "+994 50 228 29 31", "00994502282931", "994502282931", "(050) 228-29-31", "50 228 29 31"]) {
      expect(toInternational(s)).toBe("+994502282931");
    }
    expect(toInternational("+90 212 555 00 11")).toBe("+902125550011");
  });

  it("uses the phone for WhatsApp unless another number is given", () => {
    expect(contactInfo(DEFAULT_CONTACT).whatsappUrl).toBe("https://wa.me/994502282931");
    expect(contactInfo({ ...DEFAULT_CONTACT, whatsapp: "055 111 22 33" }).whatsappUrl).toBe("https://wa.me/994551112233");
  });
});
