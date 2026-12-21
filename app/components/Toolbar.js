"use client";

import { useState } from "react";
import Popover from "./Popover";
import ImportOptions from "./ImportOptions";
import usePrefs from "../hooks/usePrefs";
import { WIDTHS } from "../lib/prefs";
import { OPS, STATUSES, isActiveFilter } from "../lib/view";
import { EXPORT_FORMATS, buildTable, download } from "../lib/exporters";

export function SearchBox({ value, onChange, inputRef }) {
  return (
    <div className="search">
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search every column…  ( / )"
        aria-label="Search every column"
      />
    </div>
  );
}

export function FilterPopover({ headers, view }) {
  const { filters, setFilters, sort, applySort, status, setStatus, clearAll, activeCount, sortActive } = view;
  const upd = (i, patch) => setFilters(filters.map((f, k) => (k === i ? { ...f, ...patch } : f)));
  const badge = activeCount + (sortActive ? 1 : 0) || "";

  return (
    <Popover label="Filter & sort" badge={badge} title="Filter and sort the rows">
      <div className="pop__sec">
        <label className="pop__lab">
          Show
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="pop__sec">
        <p className="pop__h">Filters <small className="muted">(all must match)</small></p>
        {filters.map((f, i) => {
          const op = OPS.find((o) => o.id === f.op);
          return (
            <div className="frow" key={i}>
              <select value={f.col} onChange={(e) => upd(i, { col: Number(e.target.value) })} aria-label="Column">
                {headers.map((h, c) => (
                  <option key={c} value={c}>{h}</option>
                ))}
              </select>
              <select value={f.op} onChange={(e) => upd(i, { op: e.target.value })} aria-label="Condition">
                {OPS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
              {op.needsValue && (
                <input value={f.value} onChange={(e) => upd(i, { value: e.target.value })} placeholder="value" aria-label="Value" />
              )}
              <button className="btn btn--ghost" onClick={() => setFilters(filters.filter((_, k) => k !== i))} aria-label="Remove filter">
                ✕
              </button>
            </div>
          );
        })}
        <button className="btn btn--ghost" onClick={() => setFilters([...filters, { col: 0, op: "contains", value: "" }])}>
          + Add filter
        </button>
        {filters.some((f) => !isActiveFilter(f)) && <p className="muted pop__small">Filters with no value are ignored.</p>}
      </div>

      <div className="pop__sec">
        <p className="pop__h">Sort</p>
        <div className="frow">
          <select
            value={sort ? sort.col : ""}
            onChange={(e) => applySort(e.target.value === "" ? null : { col: Number(e.target.value), dir: sort?.dir || "asc" })}
            aria-label="Sort by column"
          >
            <option value="">Original order</option>
            {headers.map((h, c) => (
              <option key={c} value={c}>{h}</option>
            ))}
          </select>
          <select
            value={sort?.dir || "asc"}
            disabled={!sort}
            onChange={(e) => applySort({ ...sort, dir: e.target.value })}
            aria-label="Sort direction"
          >
            <option value="asc">A → Z, small → big</option>
            <option value="desc">Z → A, big → small</option>
          </select>
        </div>
      </div>

      <button className="btn btn--ghost" onClick={() => { clearAll(); applySort(null); }} disabled={!activeCount && !sort}>
        Clear everything
      </button>
    </Popover>
  );
}

export function StudyPopover({ view }) {
  const { shuffleOn, toggleShuffle, reshuffle, random, autoplay, setAutoplay, total } = view;
  return (
    <Popover label="Study" badge={shuffleOn || autoplay ? "on" : ""} title="Shuffle, random row and auto-advance">
      <div className="pop__sec">
        <label className="check">
          <input type="checkbox" checked={shuffleOn} onChange={toggleShuffle} />
          Shuffle the order
        </label>
        {shuffleOn && (
          <button className="btn btn--ghost" onClick={reshuffle}>Shuffle again</button>
        )}
      </div>
      <div className="pop__sec">
        <button className="btn btn--ghost" onClick={random} disabled={total < 2}>Jump to a random row (X)</button>
      </div>
      <div className="pop__sec">
        <label className="pop__lab">
          Auto-advance
          <select value={autoplay} onChange={(e) => setAutoplay(Number(e.target.value))}>
            <option value={0}>Off</option>
            <option value={5}>Every 5 seconds</option>
            <option value={10}>Every 10 seconds</option>
            <option value={20}>Every 20 seconds</option>
            <option value={45}>Every 45 seconds</option>
          </select>
        </label>
        <p className="muted pop__small">Stops by itself at the last row.</p>
      </div>
    </Popover>
  );
}

export function ColumnsPopover({ headers, cols, listCol }) {
  const onlyListCol = cols.visible.length === 1 && cols.visible[0] === listCol;
  return (
    <Popover label="Columns" badge={cols.hiddenCount || ""} title="Hide, reorder and choose the title column">
      <p className="muted pop__small">Untick to hide. Use the arrows to reorder. The circle picks the row title.</p>
      <div className="colbtns">
        <button className="btn btn--ghost" onClick={cols.showAll} disabled={!cols.hiddenCount}>Select all</button>
        <button
          className="btn btn--ghost"
          onClick={() => cols.showOnly(listCol)}
          disabled={onlyListCol}
          title={`Hide every column except ${headers[listCol]}, the one shown in the left list`}
        >
          Deselect all except {headers[listCol]}
        </button>
      </div>
      <ul className="collist">
        {cols.order.map((i, k) => (
          <li key={i}>
            <label className="check" title={headers[i]}>
              <input type="checkbox" checked={!cols.isHidden(i)} onChange={() => cols.toggle(i)} />
              <span className="collist__name">{headers[i]}</span>
            </label>
            <button
              className={`icon ${cols.titleCol === i ? "icon--on" : ""}`}
              onClick={() => cols.setTitle(cols.titleCol === i ? null : i)}
              aria-pressed={cols.titleCol === i}
              title="Use as row title"
              aria-label={`Use ${headers[i]} as row title`}
            >
              <span className="dot" aria-hidden="true" />
            </button>
            <button className="icon" onClick={() => cols.move(i, -1)} disabled={k === 0} aria-label={`Move ${headers[i]} up`}>↑</button>
            <button className="icon" onClick={() => cols.move(i, 1)} disabled={k === cols.order.length - 1} aria-label={`Move ${headers[i]} down`}>↓</button>
          </li>
        ))}
      </ul>
      <button className="btn btn--ghost" onClick={cols.reset}>Reset columns</button>
    </Popover>
  );
}

export function ExportPopover({ headers, rows, order, cols, baseName, filtered }) {
  const [scope, setScope] = useState("view");
  const [only, setOnly] = useState(true);

  const run = (key) => {
    const f = EXPORT_FORMATS[key];
    const table = buildTable({
      headers, rows, order, visible: cols.visible, scope, onlyVisible: only,
    });
    const name = `${baseName.replace(/\.[^.]+$/, "") || "export"}-${scope === "view" && filtered ? "view" : "data"}.${f.ext}`;
    download(name, f.build(table), f.mime);
  };

  return (
    <Popover label="Export" title="Download the rows you are looking at">
      <div className="pop__sec">
        <label className="pop__lab">
          Rows
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="view">Current view ({order.length.toLocaleString()})</option>
            <option value="all">Every row ({rows.length.toLocaleString()})</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} />
          Only the visible columns
        </label>
      </div>
      <div className="pop__sec pop__btns">
        {Object.entries(EXPORT_FORMATS).map(([k, f]) => (
          <button key={k} className="btn" onClick={() => run(k)}>{f.label}</button>
        ))}
      </div>
    </Popover>
  );
}

export function WidthSelect() {
  const [prefs, setPrefs] = usePrefs();
  return (
    <label className="width-pick" title="How much of the window the viewer fills">
      Width
      <select value={prefs.width} onChange={(e) => setPrefs({ width: Number(e.target.value) })}>
        {WIDTHS.map((w) => (
          <option key={w} value={w}>{w}%</option>
        ))}
      </select>
    </label>
  );
}

export function SettingsPopover({ format, options, onOptionsChange, onReimport }) {
  const [prefs, setPrefs] = usePrefs();
  return (
    <Popover label="Settings" align="right" title="Theme, text size and import options">
      <div className="pop__sec">
        <label className="pop__lab">
          Theme
          <select value={prefs.theme} onChange={(e) => setPrefs({ theme: e.target.value })}>
            <option value="system">Match my device</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label className="pop__lab">
          Text size
          <select value={prefs.font} onChange={(e) => setPrefs({ font: e.target.value })}>
            <option value="sm">Small</option>
            <option value="md">Normal</option>
            <option value="lg">Large</option>
            <option value="xl">Extra large</option>
          </select>
        </label>
        <label className="pop__lab">
          Spacing
          <select value={prefs.density} onChange={(e) => setPrefs({ density: e.target.value })}>
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </label>
      </div>
      {onReimport && (
        <div className="pop__sec">
          <p className="pop__h">Import options</p>
          <ImportOptions format={format} value={options} onChange={onOptionsChange} onApply={onReimport} applyLabel="Re-read the file" />
        </div>
      )}
    </Popover>
  );
}
