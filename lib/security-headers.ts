const dev = process.env.NODE_ENV === "development";

/**
 * Where a page may load things from. A new outside service (statistics, maps, another video site) must be added here, or
 * browsers will block it. Inline scripts stay allowed, because Next.js and the motion script in app/layout.tsx use them.
 */
const CSP = {
  "default-src": "'self'",
  "script-src": `'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src": "'self' 'unsafe-inline'",
  // YouTube stills in the admin list, and uploads when they live in Vercel Blob. blob: is the still made from a chosen video file.
  "img-src": "'self' data: blob: https://i.ytimg.com https://*.public.blob.vercel-storage.com",
  "media-src": "'self' blob:",
  // Players of the ads that are videos on a social network (lib/embed.ts).
  "frame-src": "https://www.youtube-nocookie.com https://www.tiktok.com https://www.instagram.com https://www.facebook.com",
  "object-src": "'none'",
  "base-uri": "'self'",
  "form-action": "'self'",
  "frame-ancestors": "'self'",
};

/** Sent with every response. */
export const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: Object.entries(CSP).map(([k, v]) => `${k} ${v}`).join("; ") },
  // A year of HTTPS only, for this host. Subdomains are left out: some may not have HTTPS.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
