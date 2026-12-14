import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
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
