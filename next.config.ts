import type { NextConfig } from "next";
import { site } from "./src/data/config";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy.
 *
 * Every allowance below exists because something on the site needs it:
 *   googletagmanager.com        Google Analytics 4 script
 *   google-analytics.com        GA4 measurement beacons
 *   *.analytics.google.com      GA4 regional collection endpoints
 *   accounts.google.com         Google sign-in redirect and form post
 *   *.supabase.co               database reads and writes from the server
 *   i.ytimg.com                 YouTube thumbnails on learner day pages
 *   *.googleusercontent.com     Google profile images on signed-in accounts
 *   *.razorpay.com              Razorpay Checkout: its script, its payment frame and its API
 *   *.r2.cloudflarestorage.com  System Design videos, played from signed R2 links; custom-course
 *                               videos, uploaded by the Klymb team with signed PUT links
 *   connect.facebook.net        Meta Pixel script, loaded only after OK on the cookie notice
 *   www.facebook.com            Meta Pixel events
 *   *.clarity.ms                Microsoft Clarity heatmaps and recordings, loaded only after OK on the cookie notice
 *   googleadservices.com, *.doubleclick.net, www.google.com
 *                               Google Ads conversion tag, loaded only after OK on the cookie notice
 *   verify.msg91.com, *.msg91.com
 *                               MSG91's OTP widget (as on app.klymb.ai): the phone code on the
 *                               Claude bootcamp welcome steps, /learn/tracks/claude/welcome
 *
 * 'unsafe-inline' on script-src is required by Next.js, which inlines a small
 * bootstrap and the flight payload; a nonce would mean giving up static
 * rendering everywhere. 'unsafe-eval' is development only — React Refresh
 * needs it, production does not.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://checkout.razorpay.com https://cdn.razorpay.com https://connect.facebook.net https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.clarity.ms https://*.clarity.ms https://verify.msg91.com`,
  "style-src 'self' 'unsafe-inline'",
  // Any https image: company logos are links an admin pastes from the
  // company's own site (/admin/companies), so the hosts can't be listed.
  // Images can't run code; scripts, frames and connections stay locked to
  // the hosts named here.
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' https://*.r2.cloudflarestorage.com",
  [
    "connect-src 'self'",
    "https://*.r2.cloudflarestorage.com",
    "https://*.supabase.co",
    "wss://*.supabase.co",
    "https://www.google-analytics.com",
    // The wildcard covers only subdomains; Google Analytics also posts to the bare host.
    "https://analytics.google.com",
    "https://*.analytics.google.com",
    "https://*.googletagmanager.com",
    "https://stats.g.doubleclick.net",
    "https://googleads.g.doubleclick.net",
    "https://ad.doubleclick.net",
    "https://www.googleadservices.com",
    "https://www.google.com",
    "https://*.clarity.ms",
    "https://*.razorpay.com",
    "https://www.facebook.com",
    "https://connect.facebook.net",
    "https://*.msg91.com",
    isDev ? "ws: http://localhost:*" : "",
    // Nothing for the voice coach: the browser posts its WebRTC offer to
    // /api/coach/session on this origin, and the media connection that
    // follows is not a fetch, so no CSP directive governs it.
  ]
    .filter(Boolean)
    .join(" "),
  "frame-src 'self' https://accounts.google.com https://api.razorpay.com https://checkout.razorpay.com https://td.doubleclick.net https://www.googletagmanager.com https://www.facebook.com/tr/",
  // Clickjacking: nothing may embed this site.
  "frame-ancestors 'none'",
  "base-uri 'self'",
  // Sign-in posts to Google, and the Meta Pixel posts longer events as a form
  // into a hidden frame (allowed above). Nothing else may be a form target.
  "form-action 'self' https://accounts.google.com https://www.facebook.com/tr/",
  "object-src 'none'",
  // Production is HTTPS already; on http://localhost it would break same-origin redirects.
  isDev ? "" : "upgrade-insecure-requests",
]
  .filter(Boolean)
  .join("; ");

/** The site's Permissions-Policy, with the camera set as given: closed, or this origin only. */
const PERMISSIONS = (camera: string) => `camera=${camera}, microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()`;

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Legacy equivalent of frame-ancestors, for older browsers.
  { key: "X-Frame-Options", value: "DENY" },
  {
    /**
     * The microphone is open to this origin alone, for the voice coach
     * (/learn/coach). It cannot be scoped to that one path: a second
     * Permissions-Policy header does not replace the first, the two are
     * intersected, so a closed global policy would keep the coach muted
     * however the page is served. What still stands between a script and the
     * microphone is the browser's own permission prompt, frame-ancestors
     * 'none' and the script-src above — nothing third-party runs here.
     */
    key: "Permissions-Policy",
    value: PERMISSIONS("()"),
  },
];

/**
 * The camera is off everywhere except a candidate's test (/assessment/…),
 * where a company may require webcam snapshots (0095). With camera=() on
 * those pages the browser refused the camera without even asking, and the
 * test showed "Camera blocked". Next sends one header per key, the last rule
 * that matches winning, so this replaces the global value on those pages
 * rather than adding a second header (which browsers would intersect).
 */
const testPageHeaders = [{ key: "Permissions-Policy", value: PERMISSIONS("(self)") }];

const nextConfig: NextConfig = {
  // The System Design bonus PDF is kept out of public/ and read by its route only.
  outputFileTracingIncludes: {
    "/api/sd/bonus": ["./src/data/system-design/bonus/**/*"],
    // The Advanced lessons' practice is read by lesson number at request time.
    "/learn/system-design/advanced/**": ["./src/data/system-design/advanced-practice/*.json"],
    // The certificate PDF is drawn in Archivo, read from disk at request time.
    "/learn/certificates/**": ["./src/assets/fonts/*.ttf"],
    "/admin/system-design/certificates/**": ["./src/assets/fonts/*.ttf"],
    // The hackathon certificates are drawn in Geist, as a PDF and as a picture.
    "/hackathons/certificate/**": ["./src/assets/fonts/Geist*"],
    "/admin/hackathon/certificates/**": ["./src/assets/fonts/Geist*"],
  },
  images: {
    remotePatterns: [
      // YouTube thumbnails for the day pages' reference resources.
      { protocol: "https", hostname: "i.ytimg.com" },
      // Google profile images for signed-in learners.
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // After the global rule, so it wins: the test window may ask for the camera.
      { source: "/assessment/:path*", headers: testPageHeaders },
      // The service worker must always be re-checked, or an old one outlives a deploy.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
      // Font file names carry their version (src/app/fonts.css), so they never change in place.
      { source: "/fonts/:file*.woff2", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
  /**
   * klymb.ai/hold-on (user, 28 Dec): the hackathon as one gesture, ending on
   * the winners and the next event's registration. One self-contained file,
   * public/hold-on/index.html, served as it is, outside the site's layout.
   * Every hackathon certificate prints this address, so it must keep working.
   */
  async rewrites() {
    return [{ source: "/hold-on", destination: "/hold-on/index.html" }];
  },
  /**
   * One address for the site. The Vercel alias still served everything, so a
   * visitor could be signed in on one host and not the other, and search
   * engines saw two copies. Matching the exact alias leaves preview
   * deployments (which have their own hostnames) alone.
   */
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: site.vercelAlias }],
        destination: `${site.url}/:path*`,
        permanent: true,
      },
      /**
       * app.klymb.ai, the old platform, is retired: every link to it lands on
       * the homepage here. Its pages (/dashboard, /login…) don't exist on this
       * site, so keeping the path would only show a 404. Takes effect once the
       * app.klymb.ai domain is attached to this Vercel project.
       */
      {
        source: "/:path*",
        has: [{ type: "host", value: site.retiredAppHost }],
        destination: `${site.url}/`,
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
