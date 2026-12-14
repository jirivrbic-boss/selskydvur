import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Vše kromě API a souborů, aby i adresa bez jazyka (/penzion) vedla na správnou stránku.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
