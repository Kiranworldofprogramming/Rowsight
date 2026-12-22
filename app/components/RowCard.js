"use client";

import { useRef, useState } from "react";
import ValueView from "./ValueView";
import { ripple, tilt, untilt } from "../lib/hoverFx";

export default function RowCard({
  headers,
  row,
  number, // position in the current view (1-based)
  total,
  original, // original row number (1-based)
  direction = "next",
  columns, // visible column indexes, in display order
  titleCol,
  query,
  starred,
  reviewed,
  note,
  onStar,
  onReviewed,
  onNote,
  onPrint,
  onPin,
  pinned,
}) {
  const [copied, setCopied] = useState(null);
  const timer = useRef(null);

  const copy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(key);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 1400);
  };

  const values = headers.map((_, i) => String(row[i] ?? ""));
  const title =
    (titleCol !== null && values[titleCol]?.trim()) ||
    columns.map((c) => values[c]).find((v) => v.trim()) ||
    `Row ${original}`;
  const asJson = () => JSON.stringify(Object.fromEntries(columns.map((c) => [headers[c], values[c]])), null, 2);

  return (
    <section className={`row ${reviewed ? "row--reviewed" : ""}`}>
      <p className="sr-only" role="status">Row {number} of {total}</p>

      <div className="row__top">
        <div className="row__num">
          <span className="row__big" key={number}>{number}</span>
          <span className="muted">
            of {total.toLocaleString()}
            {original !== number ? ` · file row ${original}` : ""}
          </span>
        </div>
        <div className="row__tools">
          <button
            className={`chip ${starred ? "chip--on" : ""}`}
            onClick={onStar}
            aria-pressed={starred}
            title="Star this row (B)"
          >
            {starred ? "★ Starred" : "☆ Star"}
          </button>
          <button
            className={`chip ${reviewed ? "chip--on chip--ok" : ""}`}
            onClick={onReviewed}
            aria-pressed={reviewed}
            title="Mark as reviewed (R)"
          >
            {reviewed ? "✓ Reviewed" : "Mark reviewed"}
          </button>
          <button className={`chip ${pinned ? "chip--on" : ""}`} onClick={onPin} title="Pin this row to compare it with another">
            {pinned ? "Pinned" : "Pin to compare"}
          </button>
          <button className="chip" onClick={onPrint} title="Print or save this row as PDF (P)">Print</button>
          <button className="copy copy--row" onClick={() => copy("row", asJson())}>
            {copied === "row" ? "Copied ✓" : "Copy row as JSON"}
          </button>
        </div>
      </div>

      <h2 className="row__title" key={`t${number}`}>{title}</h2>

      <dl className="fields" key={number} data-dir={direction}>
        {columns.map((i, k) => {
          const v = values[i];
          const wide = v.length > 70 || v.includes("\n");
          return (
            <div
              className={`field ${wide ? "field--wide" : ""}`}
              key={i}
              style={{ "--i": Math.min(k, 12) }}
              onPointerEnter={ripple}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <dt>{headers[i]}</dt>
              <dd><ValueView value={v} query={query} /></dd>
              {v && (
                <button className="copy copy--field" onClick={() => copy(i, v)} aria-label={`Copy ${headers[i]}`}>
                  {copied === i ? "Copied ✓" : "Copy"}
                </button>
              )}
            </div>
          );
        })}
      </dl>

      <label className="note-box">
        <span>Your note <small className="muted">(saved in this browser only)</small></span>
        <textarea
          key={original}
          defaultValue={note}
          onChange={(e) => onNote(e.target.value)}
          rows={3}
          placeholder="Write something to remember about this row…"
        />
      </label>
    </section>
  );
}
