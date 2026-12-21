"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { splitHighlight } from "../lib/values";

const ROW_H = 38;
const OVERSCAN = 8;

function Cell({ text, query }) {
  return splitHighlight(text, query).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>));
}

/** A scrolling table that only draws the rows on screen, so very large files stay fast. */
export default function TableView({ headers, rows, order, columns, rowIndex, onSelect, sort, onSort, query, marks }) {
  const boxRef = useRef(null);
  const [scroll, setScroll] = useState(0);
  const [height, setHeight] = useState(500);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.clientHeight));
    ro.observe(el);
    setHeight(el.clientHeight);
    return () => ro.disconnect();
  }, []);

  // Scroll the current row into view when it changes
  useEffect(() => {
    const el = boxRef.current;
    const pos = order.indexOf(rowIndex);
    if (!el || pos < 0) return;
    const top = pos * ROW_H;
    if (top < el.scrollTop) el.scrollTop = top;
    else if (top + ROW_H > el.scrollTop + el.clientHeight - ROW_H) el.scrollTop = top - el.clientHeight + ROW_H * 2;
  }, [rowIndex, order]);

  const first = Math.max(0, Math.floor(scroll / ROW_H) - OVERSCAN);
  const last = Math.min(order.length, Math.ceil((scroll + height) / ROW_H) + OVERSCAN);
  const slice = useMemo(() => order.slice(first, last), [order, first, last]);

  return (
    <div className="tbl" ref={boxRef} onScroll={(e) => setScroll(e.currentTarget.scrollTop)} tabIndex={0} aria-label="Table of rows">
      <table>
        <thead>
          <tr>
            <th className="tbl__n">#</th>
            {columns.map((c) => (
              <th key={c} aria-sort={sort?.col === c ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
                <button onClick={() => onSort(c)} title="Click to sort">
                  {headers[c]} <span aria-hidden="true">{sort?.col === c ? (sort.dir === "asc" ? "▲" : "▼") : ""}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {first > 0 && <tr style={{ height: first * ROW_H }} aria-hidden="true"><td colSpan={columns.length + 1} /></tr>}
          {slice.map((i) => (
            <tr
              key={i}
              className={i === rowIndex ? "is-current" : ""}
              style={{ height: ROW_H }}
              onClick={() => onSelect(order.indexOf(i) >= 0 ? order.indexOf(i) : 0)}
            >
              <td className="tbl__n">
                {marks.isStarred(i) ? "★ " : ""}
                {marks.isReviewed(i) ? "✓ " : ""}
                {i + 1}
              </td>
              {columns.map((c) => (
                <td key={c} title={String(rows[i][c] ?? "")}>
                  <Cell text={String(rows[i][c] ?? "").replace(/\s+/g, " ")} query={query} />
                </td>
              ))}
            </tr>
          ))}
          {last < order.length && (
            <tr style={{ height: (order.length - last) * ROW_H }} aria-hidden="true"><td colSpan={columns.length + 1} /></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
