import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { getSiteMessages } from "./messages";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    timeZone: "Europe/Prague",
    messages: await getSiteMessages(locale),
  };
});
