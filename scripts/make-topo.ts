// Writes the contour-line ("relief map") backgrounds: public/media/topo-dark.svg and topo-light.svg.
// The pattern tiles: every loop is also drawn shifted by one tile in each direction.
import { writeFileSync } from "node:fs";

const W = 1600, H = 1000;
const PEAKS: [number, number, number, number][] = [[1180, 260, 9, 1.0], [320, 760, 7, 2.3], [1450, 860, 5, 4.1], [640, 140, 4, 5.6]];

function loops(): string {
  let d = "";
  for (const [cx, cy, n, seed] of PEAKS) {
    for (let k = 1; k <= n; k++) {
      const r = k * 46;
      const pts: string[] = [];
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        const wob = 1 + 0.16 * Math.sin(3 * a + seed + k * 0.35) + 0.09 * Math.sin(5 * a - seed * 1.7 + k * 0.2) + 0.05 * Math.sin(9 * a + seed);
        pts.push(`${(cx + Math.cos(a) * r * wob * 1.25).toFixed(1)} ${(cy + Math.sin(a) * r * wob * 0.85).toFixed(1)}`);
      }
      d += `M${pts.join("L")}Z`;
    }
  }
  return d;
}

const d = loops();
const shifts = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => `<use href="#t" x="${x * W}" y="${y * H}"/>`)).join("");
const svg = (stroke: string, opacity: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><path id="t" d="${d}"/></defs>` +
  `<g fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="1.1">${shifts}</g></svg>`;

writeFileSync("public/media/topo-dark.svg", svg("#0f2a26", 0.09));
writeFileSync("public/media/topo-light.svg", svg("#ffffff", 0.08));
