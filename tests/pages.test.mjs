// Every page, for every role, in both languages, renders without errors or broken values.
import test from "node:test";
import assert from "node:assert/strict";
import { makeBrowser } from "./harness.mjs";

const b = makeBrowser();
await b.ready();

test("the app starts without script errors", () => {
  assert.deepEqual(b.errors, []);
  assert.match(b.els.app.innerHTML, /<header class="site"/);
});

for (const lang of ["en", "hi"]) {
  test(`all pages render for every role (${lang})`, async () => {
    S.lang = lang;
    const broken = [];
    for (const id of [null, 1, 2, 3, 4, 5]) {
      S.user = id ? user(id) : null;
      for (const view of Object.keys(VIEWS)) {
        b.location.hash = "#/" + view + (view === "passport" ? "/TC-2026-0088" : "");
        await b.tick(25);
        if (/undefined|NaN|\[object Object\]|>null</.test(b.els.app.innerHTML)) broken.push(`${S.user?.role || "guest"}:${view}`);
      }
    }
    assert.deepEqual(broken, []);
  });
}

test("a household cannot open collector pages", async () => {
  S.user = user(1);
  b.location.hash = "#/collector";
  await b.tick(25);
  assert.equal(b.location.hash, "#/household");
});
