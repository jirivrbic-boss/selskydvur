import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isDev = process.env.NODE_ENV === "development";

/** Co smí stránka načíst a kam se smí připojit. Cizí skript ani vložení webu do cizí stránky neprojde. */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com${isDev ? " ws:" : ""}`,
  "frame-src https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Prohlížeč se k webu připojí vždy jen šifrovaně, ani první návštěva nejde odposlechnout.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];
const noStore = [{ key: "Cache-Control", value: "no-store" }];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    { source: "/api/admin/:path*", headers: noStore },
    // Administrace se nikdy nemá objevit ve vyhledávání.
    { source: "/:locale/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    { source: "/:locale/admin", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    { source: "/api/offer", headers: noStore },
  ],
  // Ukrajinská verze webu skončila, staré odkazy vedou na češtinu.
  redirects: async () => [
    { source: "/uk", destination: "/cs", permanent: true },
    { source: "/uk/:path*", destination: "/cs/:path*", permanent: true },
  ],
  serverExternalPackages: ["firebase-admin", "imapflow", "mailparser", "nodemailer"],
  // Písma a logo pro PDF jídelního lístku čte server z disku, proto musí být součástí nasazení.
  outputFileTracingIncludes: {
    "/api/menu": [
      "./node_modules/@fontsource/{podkova,commissioner}/files/*-{400,600}-normal.woff",
      "./public/Fotky/Grafika_Assets/logo_cz.png",
      "./node_modules/pdfkit/js/standard-fonts/**",
    ],
  },
  images: {
    remotePatterns: [],
  },
};

export default withNextIntl(nextConfig);
