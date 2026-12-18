"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { pageKeyFromPath, sendSiteView, SITE_KEY } from "../../lib/counter";

/** Cookie-free visit counter: consent-exempt, no cookie, no identifier, sent whatever the banner says. */
export function SiteViewBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const { lang, page } = pageKeyFromPath(pathname);
    sendSiteView({ site: SITE_KEY, lang, page });
  }, [pathname]);

  return null;
}
