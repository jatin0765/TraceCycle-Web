// Test harness: loads every <script> from index.html into the real global scope, one by one,
// the way a browser runs classic scripts. Browser globals such as window.top are defined first,
// so a name clash that would break the real page also fails here. No browser or packages needed.
import vm from "vm";
import { readFileSync } from "fs";

import { fileURLToPath } from "url";
import path from "path";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function makeBrowser(root = ROOT, { storage = {}, hash = "" } = {}) {
  const els = {};
  const mk = (id) => els[id] || (els[id] = { id, innerHTML: "", textContent: "", open: false, value: "", dataset: {}, style: { setProperty() {} }, classList: { toggle() {}, add() {}, remove() {} },
    querySelector: () => null, querySelectorAll: () => [], appendChild() {}, remove() {}, addEventListener() {}, showModal() { this.open = true; }, close() { this.open = false; }, focus() {}, setAttribute() {}, scrollIntoView() {}, click() {} });
  const listeners = {};
  const location = { _h: hash, get hash() { return this._h; }, set hash(v) { this._h = v; listeners.hashchange?.(); }, replace(v) { this._h = v; listeners.hashchange?.(); } };
  const g = globalThis;
  for (const name of ["top", "parent", "self", "window", "frames", "location"]) {
    Object.defineProperty(g, name, { get: () => (name === "location" ? location : g), configurable: false, enumerable: true });
  }
  for (const name of ["name", "status", "length", "origin", "history", "screen", "event", "external", "chrome", "close", "print", "open", "stop", "find", "focus", "blur", "alert", "confirm", "prompt", "scroll", "menubar", "toolbar", "closed", "opener"]) {
    Object.defineProperty(g, name, { value: name === "chrome" ? {} : function () {}, writable: true, configurable: true, enumerable: true });
  }
  Object.assign(g, {
    setTimeout: () => 0, setInterval: () => 0,
    localStorage: { getItem: (k) => storage[k] ?? null, setItem: (k, v) => { storage[k] = String(v); }, removeItem: (k) => { delete storage[k]; } },
    document: { documentElement: mk("html"), title: "", body: mk("body"), getElementById: mk, addEventListener(n, f) { if (n === "submit") this._submit = f; }, createElement: () => mk("el" + Math.random()) },
    scrollTo() {}, addEventListener: (n, f) => { listeners[n] = f; },
  });
  const html = readFileSync(root + "/index.html", "utf8");
  const scripts = [...html.matchAll(/<script src="(js\/[^"?]+)(?:\?[^"]*)?"><\/script>/g)].map((m) => m[1]);
  const errors = [];
  for (const s of scripts) {
    try { vm.runInThisContext(readFileSync(root + "/" + s, "utf8"), { filename: s }); }
    catch (e) { errors.push(`${s}: ${e.message}`); }
  }
  return { els, location, listeners, errors, storage, ready: async () => { for (let i = 0; i < 200000 && !/<header class="site"|could not start/.test(els.app?.innerHTML || ""); i++) await new Promise((r) => setImmediate(r)); }, tick: async (n = 200) => { for (let i = 0; i < n; i++) await new Promise((r) => setImmediate(r)); } };
}
