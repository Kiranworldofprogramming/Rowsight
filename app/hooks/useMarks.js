"use client";

import { useEffect, useState } from "react";
import { readJSON, writeJSON } from "../lib/storage";

const EMPTY = { r: {}, s: {}, n: {} }; // reviewed, starred, notes — each maps original row -> value

/** Reviewed / starred / note marks, saved in the browser per file. */
export default function useMarks(storageKey) {
  const key = `rbr:marks:${storageKey}`;
  const [data, setData] = useState(() => ({ ...EMPTY, ...readJSON(key, {}) }));

  useEffect(() => {
    writeJSON(key, data);
  }, [key, data]);

  const toggle = (bucket, i) =>
    setData((d) => {
      const next = { ...d[bucket] };
      if (next[i]) delete next[i];
      else next[i] = 1;
      return { ...d, [bucket]: next };
    });

  const setNote = (i, text) =>
    setData((d) => {
      const next = { ...d.n };
      if (text === "") delete next[i];
      else next[i] = text;
      return { ...d, n: next };
    });

  return {
    data,
    reviewed: Object.keys(data.r).length,
    starred: Object.keys(data.s).length,
    noted: Object.keys(data.n).length,
    isReviewed: (i) => Boolean(data.r[i]),
    isStarred: (i) => Boolean(data.s[i]),
    note: (i) => data.n[i] || "",
    toggleReviewed: (i) => toggle("r", i),
    toggleStar: (i) => toggle("s", i),
    setNote,
    clearAll: () => setData({ r: {}, s: {}, n: {} }),
  };
}
