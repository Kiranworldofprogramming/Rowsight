"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { splitHighlight } from "../lib/values";
import ValueView from "./ValueView";
import { ripple, tilt, untilt } from "../lib/hoverFx";

const PAGE = 50;
const PREVIEW_COLS = 3;

const oneLine = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Marked({ text, query }) {
  return splitHighlight(text, query).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>));
}

function Item({ i, k, row, headers, columns, titleCol, query, current, open, starred, reviewed, onToggle, onOpenCard, onStar, onReviewed }) {
  // Details are drawn the first time a row opens, then kept so closing can animate too.
  const seen = useRef(false);
  if (open) seen.current = true;

  const hasTitle = titleCol !== null && oneLine(row[titleCol]);
  const main = hasTitle ? titleCol : columns.find((c) => oneLine(row[c]));
  const title = main === undefined ? `Row ${i + 1}` : oneLine(row[main]);
  const preview = columns.filter((c) => c !== main && oneLine(row[c])).slice(0, PREVIEW_COLS);

  return (
    <li
      data-row={i}
      className={`li ${current ? "is-current" : ""} ${open ? "is-open" : ""} ${reviewed ? "is-reviewed" : ""}`}
      style={{ "--i": Math.min(k, 14) }}
      onPointerEnter={ripple}
      onPointerMove={tilt}
      onPointerLeave={untilt}
    >
      <div className="li__head">
        <button
          className="li__main"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`li-${i}`}
          aria-current={current ? "true" : undefined}
        >
          <span className="li__n">{i + 1}</span>
          <span className="li__text">
            <span className="li__title"><Marked text={title} query={query} /></span>
            {preview.length > 0 && (
              <span className="li__sub">
                {preview.map((c) => (
                  <span className="li__bit" key={c}>
                    <span className="li__key">{headers[c]}</span> <Marked text={oneLine(row[c])} query={query} />
                  </span>
                ))}
              </span>
            )}
          </span>
          <span className="li__caret" aria-hidden="true" />
        </button>
        <button className={`li__mark li__mark--star ${starred ? "is-on" : ""}`} onClick={onStar} aria-pressed={starred} aria-label={`Star row ${i + 1}`} title="Star">
          <span key={String(starred)}>{starred ? "★" : "☆"}</span>
        </button>
        <button className={`li__mark li__mark--ok ${reviewed ? "is-on" : ""}`} onClick={onReviewed} aria-pressed={reviewed} aria-label={`Mark row ${i + 1} reviewed`} title="Mark reviewed">
          <span key={String(reviewed)}>✓</span>
        </button>
      </div>
      <div className="li__fold" id={`li-${i}`}>
        <div className="li__clip">
          {seen.current && (
            <div className="li__body">
              <dl className="li__fields">
                {columns.map((c) => (
                  <div key={c}>
                    <dt>{headers[c]}</dt>
                    <dd><ValueView value={row[c]} query={query} /></dd>
                  </div>
                ))}
              </dl>
              <button className="btn btn--ghost" onClick={onOpenCard}>Open card</button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

/**
 * The rows as an animated list, 50 to a page. Rows cascade in, open in place,
 * and glide to their new spot when the order changes (sort, shuffle, filter).
 */
export default function ListView({ headers, rows, order, columns, titleCol, position, rowIndex, query, marks, onSelect, onOpenCard }) {
  const [openRow, setOpenRow] = useState(null);
  const listRef = useRef(null);

  // The page follows the current row, so arrow keys, random and Ctrl+K all work here.
  const page = Math.floor(position / PAGE);
  const pages = Math.ceil(order.length / PAGE);
  const start = page * PAGE;
  const slice = order.slice(start, start + PAGE);

  const prevPage = useRef(page);
  const direction = page >= prevPage.current ? "next" : "prev";

  // Glide rows that stayed on the page from their old spot to the new one.
  const tops = useRef(new Map());
  const prevOrder = useRef(order);
  useLayoutEffect(() => {
    const moved = prevOrder.current !== order && !calm();
    const now = new Map();
    for (const el of listRef.current.children) {
      const id = el.dataset.row;
      const top = el.offsetTop;
      const old = tops.current.get(id);
      now.set(id, top);
      if (moved && old !== undefined && old !== top) {
        el.animate([{ transform: `translateY(${old - top}px)` }, { transform: "none" }], {
          duration: 450,
          easing: "cubic-bezier(0.2, 0.7, 0.2, 1)",
        });
      }
    }
    tops.current = now;
    prevOrder.current = order;
    prevPage.current = page;
  });

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-row="${rowIndex}"]`)
      ?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  }, [rowIndex]);

  return (
    <section className="list" aria-label="List of rows">
      <ol className="list__items" ref={listRef} data-dir={direction}>
        {slice.map((i, k) => (
          <Item
            key={i}
            i={i}
            k={k}
            row={rows[i]}
            headers={headers}
            columns={columns}
            titleCol={titleCol}
            query={query}
            current={i === rowIndex}
            open={i === openRow}
            starred={marks.isStarred(i)}
            reviewed={marks.isReviewed(i)}
            onToggle={() => { setOpenRow(openRow === i ? null : i); onSelect(start + k); }}
            onOpenCard={() => onOpenCard(start + k)}
            onStar={() => marks.toggleStar(i)}
            onReviewed={() => marks.toggleReviewed(i)}
          />
        ))}
      </ol>

      {pages > 1 && (
        <nav className="pager" aria-label="List pages">
          <button className="btn pager__btn" onClick={() => onSelect(start - PAGE)} disabled={page === 0}>
            <span aria-hidden="true">←</span> Previous
          </button>
          <span className="list__count" role="status">
            {(start + 1).toLocaleString()}–{(start + slice.length).toLocaleString()} of {order.length.toLocaleString()}
          </span>
          <button className="btn btn--primary pager__btn" onClick={() => onSelect(start + PAGE)} disabled={page >= pages - 1}>
            Next <span aria-hidden="true">→</span>
          </button>
        </nav>
      )}
    </section>
  );
}
