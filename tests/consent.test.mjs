import assert from "node:assert/strict";
import { test } from "node:test";
import { initConsentDefault, restoreConsent, setConsent, trackEvent, trackPageView } from "../src/lib/analytics.ts";

// veggie-nutriverse#76: gtag.js obeys a queued command only when it is an `arguments` object;
// a plain Array is ignored, so Accept never reached GA4 and consent stayed denied.
test("every command queued for gtag.js is one it obeys", () => {
  const store = new Map();
  globalThis.window = {
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
  };

  initConsentDefault();
  setConsent("granted");
  trackPageView("/recettes");
  trackEvent("recipe_open");

  const queued = window.dataLayer;
  assert.deepEqual(queued.map((c) => `${c[0]} ${c[1]}`).slice(0, 2), ["consent default", "consent update"]);
  assert.equal(queued[1][2].analytics_storage, "granted");
  assert.equal(queued.length, 4);
  for (const command of queued) {
    assert.equal(Object.prototype.toString.call(command), "[object Arguments]", `${command[0]} ${command[1]} is ignored by gtag.js`);
  }
});

test("a stored Accept is sent again on the next page load, anything else stays denied", () => {
  for (const [stored, updates] of [["granted", 1], ["denied", 0], [null, 0]]) {
    globalThis.window = { localStorage: { getItem: () => stored, setItem: () => {} } };
    assert.equal(restoreConsent(), stored);
    const queued = window.dataLayer ?? [];
    assert.equal(queued.length, updates, `stored ${stored}`);
    if (updates) assert.equal(queued[0][2].analytics_storage, "granted");
  }
});

// veggie-nutriverse#79: the banner promised "cookie-free" measurement while Accept grants
// analytics_storage and GA4 sets _ga cookies. The words a visitor accepts must match what Accept does.
test("the banner says Accept sets analytics cookies, never that measurement is cookie-free", async () => {
  const { readFile } = await import("node:fs/promises");
  globalThis.window = { localStorage: { getItem: () => null, setItem: () => {} } };
  setConsent("granted");
  assert.equal(window.dataLayer.at(-1)[2].analytics_storage, "granted");

  const source = await readFile(new URL("../src/app/components/ConsentBanner.tsx", import.meta.url), "utf8");
  const banner = source.slice(source.indexOf("<p"), source.indexOf("</p>")).replace(/\s+/g, " ");
  assert.match(banner, /cookies?/i, "the banner must name the cookies Accept sets");
  assert.doesNotMatch(banner, /cookie-?free|cookieless|no cookies?/i, `banner contradicts Accept: ${banner}`);
});
