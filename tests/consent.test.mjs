import assert from "node:assert/strict";
import { test } from "node:test";
import { initConsentDefault, setConsent, trackEvent, trackPageView } from "../src/lib/analytics.ts";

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
