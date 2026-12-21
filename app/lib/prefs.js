import { readJSON, writeJSON } from "./storage";

const KEY = "rbr:prefs";
export const DEFAULT_PREFS = { theme: "system", font: "md", density: "comfortable", width: 100 };
export const WIDTHS = [100, 90, 80, 70, 60, 50]; // viewer width, % of the window

let cache = null;
const listeners = new Set();

export function getPrefs() {
  if (!cache) cache = { ...DEFAULT_PREFS, ...readJSON(KEY, {}) };
  return cache;
}

export function applyPrefs(p = getPrefs()) {
  const el = document.documentElement;
  el.dataset.theme = p.theme;
  el.dataset.font = p.font;
  el.dataset.density = p.density;
  el.style.setProperty("--viewer-w", `${p.width}%`);
}

export function setPrefs(patch) {
  cache = { ...getPrefs(), ...patch };
  writeJSON(KEY, cache);
  applyPrefs(cache);
  listeners.forEach((l) => l());
}

export const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const getServerPrefs = () => DEFAULT_PREFS;
