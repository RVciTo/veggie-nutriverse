"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { pageKeyFromPath, sendSiteView, SITE_KEY } from "../../lib/counter";

/** Cookie-free visit counter: consent-exempt, no cookie, no identifier, sent whatever the banner says. */
export function SiteViewBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    // The site is one page: any other address is the 404, which is not a visit.
    if (pathname !== "/") return;
    const { lang, page } = pageKeyFromPath(pathname);
    sendSiteView({ site: SITE_KEY, lang, page });
  }, [pathname]);

  return null;
}
