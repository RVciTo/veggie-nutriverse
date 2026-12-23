/**
 * Cookie-free visit counter, the studio's consent-exempt audience measurement:
 * no cookie, no identifier, sent with `navigator.sendBeacon` so it never blocks
 * navigation, whatever the consent banner says. Same contract as pitsana.com
 * (`POST {site, lang, page, action: 'view'}`), site key `nutriverse`.
 */
export const COUNTER_URL =
  process.env.NEXT_PUBLIC_COUNTER_URL || "https://studio-counter.pitsana-studio.workers.dev";

export const SITE_KEY = "nutriverse";

export interface SiteViewPayload {
  site: string;
  lang: string;
  /** Page key, `^[a-z0-9-]{1,64}$`. */
  page: string;
}

/** The site is one page: `home`, in English. */
export function pageKeyFromPath(pathname: string): { lang: string; page: string } {
  const key = pathname
    .split("/")
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return { lang: "en", page: key || "home" };
}

/** One cookie-free `view` per page load. Never throws, never blocks. */
export function sendSiteView(payload: SiteViewPayload): void {
  if (!COUNTER_URL) return;
  if (typeof window === "undefined" || typeof navigator.sendBeacon !== "function") return;
  if (navigator.webdriver) return;
  try {
    navigator.sendBeacon(`${COUNTER_URL}/c`, JSON.stringify({ ...payload, action: "view" }));
  } catch {
    // Best-effort audience measurement.
  }
}
