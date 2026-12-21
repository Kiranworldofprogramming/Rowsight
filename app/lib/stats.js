const NUM = /^-?\d+(\.\d+)?$/;

/** Summary of one column's values (strings). */
export function columnStats(values) {
  const filled = values.map((v) => String(v ?? "").trim()).filter(Boolean);
  const counts = new Map();
  for (const v of filled) counts.set(v, (counts.get(v) || 0) + 1);

  const nums = filled.filter((v) => NUM.test(v)).map(Number);
  const numeric = filled.length > 0 && nums.length / filled.length >= 0.9;

  const out = {
    total: values.length,
    filled: filled.length,
    empty: values.length - filled.length,
    unique: counts.size,
    numeric,
    top: [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
      .slice(0, 6)
      .map(([value, count]) => ({ value, count })),
  };

  if (numeric) {
    const sorted = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    out.min = sorted[0];
    out.max = sorted[sorted.length - 1];
    out.mean = sorted.reduce((s, n) => s + n, 0) / sorted.length;
    out.median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return out;
}
