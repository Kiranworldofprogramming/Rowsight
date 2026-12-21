// Pure helpers that decide which rows are shown, and in which order.

export const OPS = [
  { id: "contains", label: "contains", needsValue: true },
  { id: "equals", label: "is", needsValue: true },
  { id: "not", label: "is not", needsValue: true },
  { id: "empty", label: "is empty", needsValue: false },
  { id: "filled", label: "is not empty", needsValue: false },
];

export const STATUSES = [
  { id: "all", label: "All rows" },
  { id: "unreviewed", label: "Not reviewed yet" },
  { id: "reviewed", label: "Reviewed" },
  { id: "starred", label: "Starred" },
  { id: "noted", label: "Has a note" },
];

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export function matchesFilter(cell, f) {
  const c = String(cell ?? "").trim().toLowerCase();
  const v = String(f.value ?? "").trim().toLowerCase();
  switch (f.op) {
    case "contains": return c.includes(v);
    case "equals": return c === v;
    case "not": return c !== v;
    case "empty": return c === "";
    case "filled": return c !== "";
    default: return true;
  }
}

/** A filter only counts once it has what it needs (a value, unless it is an empty/filled check). */
export const isActiveFilter = (f) => f.op === "empty" || f.op === "filled" || String(f.value ?? "").trim() !== "";

function statusMatch(status, marks, i) {
  switch (status) {
    case "unreviewed": return !marks.r[i];
    case "reviewed": return !!marks.r[i];
    case "starred": return !!marks.s[i];
    case "noted": return !!marks.n[i];
    default: return true;
  }
}

/** Deterministic shuffle (so a shuffled order stays the same until you reshuffle). */
export function seededShuffle(n, seed) {
  const idx = Array.from({ length: n }, (_, i) => i);
  let a = seed >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

/**
 * Returns the original row numbers (0-based) to show, in order.
 * `marks` is { r, s, n } (maps of row -> truthy) or null when not needed.
 */
export function computeOrder({ rows, filters = [], query = "", sort = null, shuffleSeed = null, status = "all", marks = null }) {
  const q = query.trim().toLowerCase();
  const active = filters.filter(isActiveFilter);
  let idx = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (q && !r.some((c) => String(c).toLowerCase().includes(q))) continue;
    if (active.length && !active.every((f) => matchesFilter(r[f.col], f))) continue;
    if (marks && status !== "all" && !statusMatch(status, marks, i)) continue;
    idx.push(i);
  }

  if (shuffleSeed !== null) {
    const mix = seededShuffle(idx.length, shuffleSeed);
    idx = mix.map((k) => idx[k]);
  } else if (sort) {
    const dir = sort.dir === "desc" ? -1 : 1;
    idx.sort((a, b) => {
      const x = String(rows[a][sort.col] ?? "").trim();
      const y = String(rows[b][sort.col] ?? "").trim();
      if (!x && y) return 1; // empty values always go last
      if (x && !y) return -1;
      return dir * collator.compare(x, y) || a - b;
    });
  }
  return idx;
}

export const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
