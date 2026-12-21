"use client";

import ValueView from "./ValueView";

/** Shows two rows next to each other, with differences highlighted. */
export default function CompareView({ headers, rows, columns, a, b, onPinCurrent, onClear, onPickA }) {
  if (a === undefined || b === undefined || a === b) {
    return (
      <section className="row compare-empty">
        <h2 className="row__title">Compare two rows</h2>
        <p>
          {a === undefined
            ? "Open a row, then press “Pin to compare” on the card view. Move to another row and come back here."
            : "Pinned row " + (a + 1) + ". Move to a different row to see them side by side."}
        </p>
        <button className="btn" onClick={onPinCurrent}>Pin the current row</button>
      </section>
    );
  }
  return (
    <section className="row compare">
      <div className="compare__top">
        <h2 className="row__title">Row {a + 1} vs row {b + 1}</h2>
        <div>
          <button className="btn btn--ghost" onClick={onPickA}>Swap sides</button>
          <button className="btn btn--ghost" onClick={onClear}>Stop comparing</button>
        </div>
      </div>
      <div className="compare__grid" role="table" aria-label="Comparison">
        <div className="compare__h" role="row">
          <span role="columnheader">Column</span>
          <span role="columnheader">Row {a + 1} (pinned)</span>
          <span role="columnheader">Row {b + 1} (current)</span>
        </div>
        {columns.map((c) => {
          const x = String(rows[a][c] ?? "");
          const y = String(rows[b][c] ?? "");
          const diff = x.trim() !== y.trim();
          return (
            <div className={`compare__r ${diff ? "is-diff" : ""}`} role="row" key={c}>
              <span className="compare__k" role="rowheader">{headers[c]}</span>
              <span role="cell"><ValueView value={x} /></span>
              <span role="cell"><ValueView value={y} /></span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
