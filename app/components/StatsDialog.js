"use client";

import { useMemo, useState } from "react";
import Dialog from "./Dialog";
import { columnStats } from "../lib/stats";

const fmt = (n) => (Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString(undefined, { maximumFractionDigits: 2 }));

export default function StatsDialog({ open, onClose, headers, rows, order }) {
  const [col, setCol] = useState(0);
  const [scope, setScope] = useState("view");

  const stats = useMemo(() => {
    if (!open) return null;
    const idx = scope === "view" ? order : rows.map((_, i) => i);
    return columnStats(idx.map((i) => rows[i][col]));
  }, [open, rows, order, col, scope]);

  return (
    <Dialog open={open} onClose={onClose} title="Column summary">
      <div className="stats__pick">
        <label>
          Column
          <select value={col} onChange={(e) => setCol(Number(e.target.value))}>
            {headers.map((h, i) => (
              <option key={i} value={i}>{h}</option>
            ))}
          </select>
        </label>
        <label>
          Rows
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="view">Current view</option>
            <option value="all">Every row</option>
          </select>
        </label>
      </div>
      {stats && (
        <>
          <dl className="stats">
            <div><dt>Rows</dt><dd>{fmt(stats.total)}</dd></div>
            <div><dt>Filled</dt><dd>{fmt(stats.filled)}</dd></div>
            <div><dt>Empty</dt><dd>{fmt(stats.empty)}</dd></div>
            <div><dt>Different values</dt><dd>{fmt(stats.unique)}</dd></div>
            {stats.numeric && (
              <>
                <div><dt>Smallest</dt><dd>{fmt(stats.min)}</dd></div>
                <div><dt>Largest</dt><dd>{fmt(stats.max)}</dd></div>
                <div><dt>Average</dt><dd>{fmt(stats.mean)}</dd></div>
                <div><dt>Middle (median)</dt><dd>{fmt(stats.median)}</dd></div>
              </>
            )}
          </dl>
          {stats.top.length > 0 && (
            <>
              <h3 className="stats__h">Most common values</h3>
              <ul className="bars">
                {stats.top.map((t) => (
                  <li key={t.value}>
                    <span className="bars__label" title={t.value}>{t.value}</span>
                    <span className="bars__track">
                      <span style={{ width: `${(t.count / stats.top[0].count) * 100}%` }} />
                    </span>
                    <span className="bars__n">{t.count.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </Dialog>
  );
}
