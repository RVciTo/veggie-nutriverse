import assert from "node:assert/strict";
import { test } from "node:test";
import { pageKeyFromPath, sendSiteView } from "../src/lib/counter.ts";

test("root maps to home, English", () => {
  assert.deepEqual(pageKeyFromPath("/"), { lang: "en", page: "home" });
});

test("key matches the Worker's page pattern", () => {
  assert.match(pageKeyFromPath("/A b/ç").page, /^[a-z0-9-]{1,64}$/);
  assert.equal(pageKeyFromPath("/" + "a".repeat(100)).page.length, 64);
});

test("sends one view with no cookie and no identifier", () => {
  const sent = [];
  globalThis.window = {};
  Object.defineProperty(globalThis, "navigator", { value: { sendBeacon: (u, b) => sent.push([u, b]) }, configurable: true });
  sendSiteView({ site: "nutriverse", lang: "en", page: "home" });
  assert.equal(sent.length, 1);
  assert.match(sent[0][0], /\/c$/);
  assert.deepEqual(JSON.parse(sent[0][1]), { site: "nutriverse", lang: "en", page: "home", action: "view" });
});

test("an automated browser sends nothing", () => {
  const sent = [];
  globalThis.window = {};
  Object.defineProperty(globalThis, "navigator", { value: { webdriver: true, sendBeacon: (u, b) => sent.push([u, b]) }, configurable: true });
  sendSiteView({ site: "nutriverse", lang: "en", page: "home" });
  assert.equal(sent.length, 0);
});
