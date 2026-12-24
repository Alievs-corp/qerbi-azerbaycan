import { describe, expect, it } from "vitest";
import { youtubeId } from "@/lib/youtube";

const ID = "dQw4w9WgXcQ";

describe("youtubeId", () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/watch?app=desktop&v=${ID}&t=42s&list=PL1`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}?si=abc123`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/live/${ID}?feature=share`,
    `https://www.youtube.com/embed/${ID}`,
    `youtube.com/watch?v=${ID}`,
    `  youtu.be/${ID}  `,
  ])("reads %s", (link) => expect(youtubeId(link)).toBe(ID));

  it.each([
    "", "salam", "https://vimeo.com/12345", "https://www.youtube.com/@kanal", "https://www.youtube.com/watch?v=qisa",
    `https://youtube.com.evil.az/watch?v=${ID}`, `https://evil.az/youtu.be/${ID}`, `javascript:alert("${ID}")`,
    `https://youtu.be/${ID}"onload=x`,
  ])("refuses %s", (link) => expect(youtubeId(link)).toBeNull());
});
