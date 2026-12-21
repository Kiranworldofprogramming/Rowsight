"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Dialog from "./Dialog";

const MAX = 40;

/** Ctrl+K: type any text and jump straight to a matching row. */
export default function CommandPalette({ open, onClose, headers, rows, titleCol, onPick }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => input.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo(() => {
    if (!open) return [];
    const needle = q.trim().toLowerCase();
    const out = [];
    for (let i = 0; i < rows.length && out.length < MAX; i++) {
      const r = rows[i];
      const t = titleCol !== null ? String(r[titleCol] ?? "") : "";
      const title = t.trim() || String(r.find((c) => String(c).trim()) ?? "") || `Row ${i + 1}`;
      if (!needle) {
        out.push({ i, title, hint: "" });
        continue;
      }
      const c = r.findIndex((x) => String(x).toLowerCase().includes(needle));
      if (c >= 0) out.push({ i, title, hint: c === titleCol ? "" : `${headers[c]}: ${String(r[c]).slice(0, 80)}` });
    }
    return out;
  }, [open, q, rows, headers, titleCol]);

  const choose = (item) => {
    if (!item) return;
    onPick(item.i);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="Jump to a row">
      <input
        ref={input}
        className="pal__in"
        value={q}
        onChange={(e) => { setQ(e.target.value); setSel(0); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
          if (e.key === "Enter") { e.preventDefault(); choose(results[sel]); }
        }}
        placeholder="Type to search all rows…"
        aria-label="Search all rows"
      />
      <ul className="pal__list" role="listbox">
        {results.map((r, k) => (
          <li key={r.i} role="option" aria-selected={k === sel}>
            <button className={k === sel ? "is-sel" : ""} onMouseEnter={() => setSel(k)} onClick={() => choose(r)}>
              <span className="pal__t">{r.title}</span>
              {r.hint && <span className="pal__h">{r.hint}</span>}
              <span className="side__n">{r.i + 1}</span>
            </button>
          </li>
        ))}
        {results.length === 0 && <li className="muted pal__none">Nothing matches.</li>}
      </ul>
    </Dialog>
  );
}
