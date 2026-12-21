"use client";

import { useEffect, useMemo, useState } from "react";
import { readJSON, writeJSON } from "../lib/storage";

/** Which columns are shown, in what order, and which one is used as the row title. */
export default function useColumns(storageKey, headers) {
  const key = `rbr:cols:${storageKey}`;
  const n = headers.length;
  const [prefs, setPrefs] = useState(() => ({ hidden: [], order: [], title: null, ...readJSON(key, {}) }));

  useEffect(() => {
    writeJSON(key, prefs);
  }, [key, prefs]);

  const order = useMemo(() => {
    const base = prefs.order.filter((i) => i < n);
    const rest = headers.map((_, i) => i).filter((i) => !base.includes(i));
    return [...base, ...rest];
  }, [prefs.order, headers, n]);

  const hidden = prefs.hidden.filter((i) => i < n);
  const visible = order.filter((i) => !hidden.includes(i));
  const titleCol = prefs.title !== null && prefs.title < n ? prefs.title : null;

  const toggle = (i) =>
    setPrefs((p) => {
      const isHidden = p.hidden.includes(i);
      if (!isHidden && order.length - p.hidden.filter((h) => h < n).length <= 1) return p; // keep at least one
      return { ...p, hidden: isHidden ? p.hidden.filter((h) => h !== i) : [...p.hidden, i] };
    });

  const move = (i, dir) =>
    setPrefs((p) => {
      const list = [...order];
      const at = list.indexOf(i);
      const to = at + dir;
      if (to < 0 || to >= list.length) return p;
      [list[at], list[to]] = [list[to], list[at]];
      return { ...p, order: list };
    });

  return {
    order,
    visible,
    hiddenCount: hidden.length,
    isHidden: (i) => hidden.includes(i),
    titleCol,
    setTitle: (i) => setPrefs((p) => ({ ...p, title: i })),
    toggle,
    showAll: () => setPrefs((p) => ({ ...p, hidden: [] })),
    showOnly: (keep) => setPrefs((p) => ({ ...p, hidden: order.filter((i) => i !== keep) })),
    move,
    reset: () => setPrefs({ hidden: [], order: [], title: null }),
  };
}
