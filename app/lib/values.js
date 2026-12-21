// Works out what a cell value is, so it can be shown nicely (links, code, numbers, dates).

const IMAGE = /\.(png|jpe?g|gif|webp|svg|avif)(\?\S*)?$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_HINT = /[{};]|=>|\bfunction\b|\bdef\b|\bclass\b|\breturn\b|\bimport\b|#include|^\s{2,}\S|\t/m;

export function looksLikeCode(text) {
  return text.includes("\n") && CODE_HINT.test(text);
}

function prettyJson(t) {
  if (!((t.startsWith("{") && t.endsWith("}")) || (t.startsWith("[") && t.endsWith("]")))) return null;
  try {
    return JSON.stringify(JSON.parse(t), null, 2);
  } catch {
    return null;
  }
}

export function formatNumber(t) {
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  if (/^-?0\d/.test(t)) return null; // looks like an ID or phone number
  const n = Number(t);
  if (!Number.isFinite(n) || Math.abs(n) < 10000 || t.replace(/[-.]/g, "").length > 15) return null;
  return n.toLocaleString(undefined, { maximumFractionDigits: 6 });
}

export function formatDate(t) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ]([\d:.]+)(Z|[+-]\d{2}:?\d{2})?)?$/.exec(t);
  if (!m) return null;
  const [, y, mo, d, time] = m;
  const date = time ? new Date(t.replace(" ", "T")) : new Date(Number(y), Number(mo) - 1, Number(d));
  if (Number.isNaN(date.getTime())) return null;
  // new Date(2022, 12, 45) quietly rolls over, so check that the pieces survived
  if (!time && (date.getMonth() !== Number(mo) - 1 || date.getDate() !== Number(d))) return null;
  const day = date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  return time ? `${day}, ${date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : day;
}

/** → { type, ...details }. type is one of: empty, code, multiline, image, url, email, number, date, text */
export function classify(value) {
  const s = String(value ?? "");
  const t = s.trim();
  if (!t) return { type: "empty" };

  if (/^https?:\/\/\S+$/i.test(t)) return IMAGE.test(t) ? { type: "image", url: t } : { type: "url", url: t };
  if (EMAIL.test(t)) return { type: "email", url: `mailto:${t}` };

  const json = prettyJson(t);
  if (json && (t.length > 60 || t.includes("\n"))) return { type: "code", text: json, lang: "json" };

  if (s.includes("\n")) return looksLikeCode(s) ? { type: "code", text: s, lang: "code" } : { type: "multiline" };

  const num = formatNumber(t);
  if (num) return { type: "number", text: num };
  const date = formatDate(t);
  if (date) return { type: "date", text: date };
  return { type: "text" };
}

/** Splits text into pieces so matches of `query` can be highlighted. */
export function splitHighlight(text, query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const parts = [];
  let at = 0;
  for (;;) {
    const i = lower.indexOf(q, at);
    if (i === -1) break;
    if (i > at) parts.push({ text: text.slice(at, i), hit: false });
    parts.push({ text: text.slice(i, i + q.length), hit: true });
    at = i + q.length;
  }
  if (at < text.length) parts.push({ text: text.slice(at), hit: false });
  return parts.length ? parts : [{ text, hit: false }];
}
