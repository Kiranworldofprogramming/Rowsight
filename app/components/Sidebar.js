"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const MAX_SHOWN = 500;

/** Lists the rows in the current view. Pick which column's values to show, and narrow the list. */
export default function Sidebar({ headers, rows, order, rowIndex, onSelect, marks, col, onColChange }) {
  const [query, setQuery] = useState("");
  const listRef = useRef(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = order.map((i, pos) => ({ i, pos, label: String(rows[i][col] ?? "").trim() }));
    return q ? all.filter((it) => it.label.toLowerCase().includes(q)) : all;
  }, [rows, order, col, query]);

  const shown = items.slice(0, MAX_SHOWN);

  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector('[aria-current="true"]');
    if (!list || !active) return;
    const top = active.offsetTop - list.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + active.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + active.offsetHeight - list.clientHeight;
  }, [rowIndex, items]);

  return (
    <aside className="side" aria-label="Jump to a row">
      <label className="side__label">
        Show values from
        <select value={col} onChange={(e) => onColChange(Number(e.target.value))}>
          {headers.map((h, i) => (
            <option key={i} value={i}>{h}</option>
          ))}
        </select>
      </label>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`Search ${headers[col] ?? "values"}`}
        aria-label="Search values"
      />

      <ul className="side__list" ref={listRef}>
        {shown.map((it) => (
          <li key={it.i}>
            <button
              className={`side__item ${it.i === rowIndex ? "side__item--active" : ""}`}
              aria-current={it.i === rowIndex ? "true" : undefined}
              onClick={() => onSelect(it.pos)}
              title={it.label}
            >
              <span className="side__text">{it.label}</span>
              <span className="side__marks" aria-hidden="true">
                {marks.isStarred(it.i) ? <b className="mk mk--star">★</b> : null}
                {marks.isReviewed(it.i) ? <b className="mk mk--ok">✓</b> : null}
              </span>
              <span className="side__n">{it.i + 1}</span>
            </button>
          </li>
        ))}
      </ul>

      {items.length === 0 && <p className="side__note">No matching rows.</p>}
      {items.length > MAX_SHOWN && (
        <p className="side__note">Showing the first {MAX_SHOWN} of {items.length}. Search to narrow the list.</p>
      )}
    </aside>
  );
}
