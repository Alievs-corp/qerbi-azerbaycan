// Puffs are laid out once with a fixed seed, so server and client draw the same clouds.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = rng(7);
const PUFFS = Array.from({ length: 22 }, (_, i) => {
  const w = 200 + r() * 220;
  return { w: Math.round(w), h: Math.round(w * 0.62), left: +((i / 22) * 120 - 10).toFixed(2), bottom: Math.round(10 + r() * 80), o: +(0.75 + r() * 0.25).toFixed(2) };
});

/** The bottom of a photo dissolving into the wine background through a bank of soft cloud. */
export function CloudEdge() {
  return (
    <div aria-hidden="true" data-clouds className="pointer-events-none absolute inset-x-[-10%] -bottom-px -z-10 h-[22rem]">
      {PUFFS.map((p, i) => (
        <span key={i} className="absolute rounded-full bg-wine blur-[28px]"
          style={{ width: p.w, height: p.h, left: `${p.left}%`, bottom: p.bottom, opacity: p.o }} />
      ))}
      <span className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-wine to-75%" />
    </div>
  );
}
