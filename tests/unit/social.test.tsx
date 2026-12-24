// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SocialLinks } from "@/components/SocialLinks";
import { NO_SOCIALS, socialLinks, socialUrl } from "@/lib/social";

afterEach(cleanup);

describe("social links", () => {
  it("accepts the usual ways to paste a link", () => {
    expect(socialUrl(" instagram.com/qerbi ", "instagram")).toBe("https://instagram.com/qerbi");
    expect(socialUrl("http://www.instagram.com/qerbi", "instagram")).toBe("https://www.instagram.com/qerbi");
    expect(socialUrl("https://m.youtube.com/@qerbi", "youtube")).toBe("https://m.youtube.com/@qerbi");
    expect(socialUrl("https://www.facebook.com/profile.php?id=1", "facebook")).toBe("https://www.facebook.com/profile.php?id=1");
    expect(socialUrl("linkedin.com/company/qerbi")).toBe("https://linkedin.com/company/qerbi");
  });

  it("refuses anything else", () => {
    for (const s of ["@qerbi", "qerbi", "https://instagram.com/", "https://notinstagram.com/qerbi", "https://instagram.com.evil.az/q", "https://instagram.com@evil.az/q", "javascript:alert(1)"]) {
      expect(socialUrl(s, "instagram"), s).toBeNull();
    }
    for (const s of ["javascript:alert(1)", "qerbi", "ftp://a.az/b", "a b.az"]) expect(socialUrl(s), s).toBeNull();
  });

  it("shows only the filled links, and nothing when there are none", () => {
    const { container, rerender } = render(<SocialLinks links={socialLinks(NO_SOCIALS)} />);
    expect(container.innerHTML).toBe("");
    rerender(<SocialLinks links={socialLinks({ ...NO_SOCIALS, instagram: "https://instagram.com/qerbi" })} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Instagram" }).getAttribute("href")).toBe("https://instagram.com/qerbi");
  });
});
