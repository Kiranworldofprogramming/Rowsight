"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useRowView from "../hooks/useRowView";
import useMarks from "../hooks/useMarks";
import useColumns from "../hooks/useColumns";
import { readJSON, writeJSON } from "../lib/storage";
import "../viewer-ui.css";
import ViewerHeader from "./ViewerHeader";
import RowCard from "./RowCard";
import Pager from "./Pager";
import Sidebar from "./Sidebar";
import TableView from "./TableView";
import CompareView from "./CompareView";
import ListView from "./ListView";
import StatsDialog from "./StatsDialog";
import ShortcutsDialog from "./ShortcutsDialog";
import CommandPalette from "./CommandPalette";
import InstallButton from "./InstallButton";
import { SearchBox, FilterPopover, StudyPopover, ColumnsPopover, ExportPopover, WidthSelect, SettingsPopover } from "./Toolbar";

const MIN_W = 220;
const MAX_W = 640;
const DEFAULT_W = 280;
const clampW = (n) => (Number.isFinite(n) ? Math.min(MAX_W, Math.max(MIN_W, n)) : DEFAULT_W);

const MODES = [
  ["card", "Card", "1"],
  ["table", "Table", "2"],
  ["compare", "Compare", "3"],
  ["list", "List", "4"],
];

export default function LoadedViewer({ format, sheet, storageKey, onReset }) {
  const { headers, rows } = sheet;
  const marks = useMarks(storageKey);
  const cols = useColumns(storageKey, headers);
  const view = useRowView({ rows, storageKey, marks: marks.data });
  const { order, position, rowIndex, total, goTo, random } = view;

  const [mode, setMode] = useState("card");
  const [listCol, setListCol] = useState(cols.titleCol ?? 0); // column shown in the left list
  const [pin, setPin] = useState(null);
  const [focus, setFocus] = useState(false);
  const [dialog, setDialog] = useState(null); // "stats" | "keys" | "jump" | null
  const searchRef = useRef(null);

  // Sidebar: open/closed and width, remembered between visits
  const [side, setSide] = useState(() => {
    const s = readJSON("rbr:sidebar", {});
    return { open: s.open !== false, w: clampW(s.w) };
  });
  const sideOpen = side.open;
  const sideW = side.w;
  const [resizing, setResizing] = useState(false);
  const drag = useRef(null);
  useEffect(() => writeJSON("rbr:sidebar", side), [side]);
  const setSideOpen = (fn) => setSide((s) => ({ ...s, open: typeof fn === "function" ? fn(s.open) : fn }));
  const setSideW = (fn) => setSide((s) => ({ ...s, w: clampW(typeof fn === "function" ? fn(s.w) : fn) }));

  const onDown = (e) => {
    drag.current = { x: e.clientX, w: sideW };
    e.currentTarget.setPointerCapture(e.pointerId);
    setResizing(true);
  };
  const onMove = (e) => {
    if (drag.current) setSideW(drag.current.w + e.clientX - drag.current.x);
  };
  const onUp = () => {
    drag.current = null;
    setResizing(false);
  };
  const onResizerKey = (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); setSideW((w) => w - 24); }
    if (e.key === "ArrowRight") { e.preventDefault(); setSideW((w) => w + 24); }
  };

  // Which way did we just move? Used to slide the row card in from the right side.
  const prev = useRef(0);
  const direction = position >= prev.current ? "next" : "prev";
  useEffect(() => {
    prev.current = position;
  });

  const print = useCallback(() => {
    setMode("card");
    setTimeout(() => window.print(), 60);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setDialog("jump");
        return;
      }
      const t = e.target;
      if (["INPUT", "SELECT", "TEXTAREA"].includes(t.tagName) || t.isContentEditable) return;
      if (t.closest?.('[role="separator"]') || document.querySelector("dialog[open]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === "ArrowRight") goTo((i) => i + 1);
      else if (k === "ArrowLeft") goTo((i) => i - 1);
      else if (k === "Home") goTo(0);
      else if (k === "End") goTo(total - 1);
      else if (k === "?") setDialog("keys");
      else if (k === "/") { e.preventDefault(); searchRef.current?.focus(); }
      else if (k === "Escape") setFocus(false);
      else {
        const l = k.toLowerCase();
        if (l === "s") setSideOpen((o) => !o);
        else if (l === "f") setFocus((f) => !f);
        else if (l === "x") random();
        else if (l === "p" && total) print();
        else if (l === "r" && rowIndex !== undefined) marks.toggleReviewed(rowIndex);
        else if (l === "b" && rowIndex !== undefined) marks.toggleStar(rowIndex);
        else if (k === "1") setMode("card");
        else if (k === "2") setMode("table");
        else if (k === "3") setMode("compare");
        else if (k === "4") setMode("list");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const hasSide = mode === "card" || mode === "compare"; // table and list already show every row
  const showSide = sideOpen && hasSide && !focus;
  const filtered = view.activeCount > 0 || view.sortActive || view.shuffleOn;
  const reviewedPct = rows.length ? Math.round((marks.reviewed / rows.length) * 100) : 0;
  const baseName = sheet.fileName;

  return (
    <main className={`shell shell--viewer ${focus ? "is-focus" : ""}`} style={{ "--fc": format.color }}>
      <ViewerHeader
        format={format}
        total={rows.length}
        columns={headers.length}
        fileName={sheet.fileName}
        sheetNames={sheet.sheetNames}
        sheetName={sheet.sheetName}
        onSheetChange={sheet.changeSheet}
        onReset={onReset}
        sidebarOpen={hasSide ? sideOpen : undefined}
        onToggleSidebar={hasSide ? () => setSideOpen((o) => !o) : undefined}
        extra={<InstallButton />}
      />

      <div className="toolbar">
        <SearchBox value={view.query} onChange={view.setQuery} inputRef={searchRef} />
        <FilterPopover headers={headers} view={view} />
        <StudyPopover view={view} />
        <ColumnsPopover headers={headers} cols={cols} listCol={listCol} />
        <button className="btn btn--ghost" onClick={() => setDialog("stats")}>Summary</button>
        <ExportPopover headers={headers} rows={rows} order={order} cols={cols} baseName={baseName} filtered={filtered} />
        <div className="seg" role="group" aria-label="View">
          {MODES.map(([id, label, key]) => (
            <button key={id} className={mode === id ? "is-on" : ""} aria-pressed={mode === id} onClick={() => setMode(id)} title={`${label} view (${key})`}>
              {label}
            </button>
          ))}
        </div>
        <button className="btn btn--ghost" onClick={() => setFocus(true)} title="Hide everything but the row (F)">Focus</button>
        <button className="btn btn--ghost" onClick={() => setDialog("jump")} title="Jump to a row (Ctrl+K)">Jump…</button>
        <button className="btn btn--ghost" onClick={() => setDialog("keys")} aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">?</button>
        <WidthSelect />
        <SettingsPopover
          format={format}
          options={sheet.options}
          onOptionsChange={sheet.setOptions}
          onReimport={sheet.canReimport ? () => sheet.reimport(sheet.options) : undefined}
        />
      </div>

      {sheet.error && <p className="banner" role="alert">{sheet.error}</p>}

      {sheet.headerRow > 1 && (
        <p className="notice" role="status">
          Column names are taken from row {sheet.headerRow} of the file, and the rows above it are skipped.
          <button className="linkish" onClick={() => sheet.reimport({ ...sheet.options, headerRow: 1 })}>Use row 1 instead</button>
        </p>
      )}

      <div className="statusbar">
        <span>
          {filtered ? <strong>{total.toLocaleString()}</strong> : total.toLocaleString()} of {rows.length.toLocaleString()} rows
          {view.activeCount > 0 && (
            <button className="linkish" onClick={view.clearAll}>Clear filters</button>
          )}
        </span>
        <span className="statusbar__prog" title={`${marks.reviewed} reviewed · ${marks.starred} starred · ${marks.noted} with notes`}>
          <span className="bar-mini"><span style={{ width: `${reviewedPct}%` }} /></span>
          ✓ {marks.reviewed.toLocaleString()} reviewed
          {marks.starred ? ` · ★ ${marks.starred.toLocaleString()}` : ""}
          {marks.noted ? ` · ${marks.noted.toLocaleString()} notes` : ""}
          {marks.reviewed + marks.starred + marks.noted > 0 && (
            <button
              className="linkish"
              onClick={() => { if (window.confirm("Remove all reviewed, starred and note marks for this file?")) marks.clearAll(); }}
            >
              Reset
            </button>
          )}
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="empty">This sheet has no data rows. Pick another sheet or open a different file.</p>
      ) : total === 0 ? (
        <div className="empty">
          <p>No rows match your search or filters.</p>
          <button className="btn" onClick={() => { view.clearAll(); view.applySort(null); }}>Clear search and filters</button>
        </div>
      ) : (
        <>
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${((position + 1) / total) * 100}%` }} />
          </div>
          <div
            className={`layout ${resizing ? "is-resizing" : ""}`}
            data-open={showSide}
            style={{ "--side-w": `${sideW}px` }}
          >
            <div className="side-wrap" data-open={showSide}>
              <Sidebar
                key={storageKey}
                headers={headers}
                rows={rows}
                order={order}
                rowIndex={rowIndex}
                onSelect={goTo}
                marks={marks}
                col={listCol}
                onColChange={setListCol}
              />
            </div>
            <div
              className="resizer"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize list. Drag, or use the left and right arrow keys."
              aria-valuenow={sideW}
              aria-valuemin={MIN_W}
              aria-valuemax={MAX_W}
              tabIndex={showSide ? 0 : -1}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onDoubleClick={() => setSideW(DEFAULT_W)}
              onKeyDown={onResizerKey}
            />
            <div className="content">
              {mode === "card" && (
                <>
                  <RowCard
                    headers={headers}
                    row={rows[rowIndex]}
                    number={position + 1}
                    total={total}
                    original={rowIndex + 1}
                    direction={direction}
                    columns={cols.visible}
                    titleCol={cols.titleCol}
                    query={view.query}
                    starred={marks.isStarred(rowIndex)}
                    reviewed={marks.isReviewed(rowIndex)}
                    note={marks.note(rowIndex)}
                    onStar={() => marks.toggleStar(rowIndex)}
                    onReviewed={() => marks.toggleReviewed(rowIndex)}
                    onNote={(t) => marks.setNote(rowIndex, t)}
                    onPrint={print}
                    onPin={() => { setPin(pin === rowIndex ? null : rowIndex); }}
                    pinned={pin === rowIndex}
                  />
                  <Pager position={position} total={total} onChange={goTo} onRandom={random} />
                </>
              )}
              {mode === "table" && (
                <TableView
                  headers={headers}
                  rows={rows}
                  order={order}
                  columns={cols.visible}
                  rowIndex={rowIndex}
                  onSelect={(p) => { goTo(p); setMode("card"); }}
                  sort={view.sortActive ? view.sort : null}
                  onSort={view.toggleSort}
                  query={view.query}
                  marks={marks}
                />
              )}
              {mode === "list" && (
                <ListView
                  headers={headers}
                  rows={rows}
                  order={order}
                  columns={cols.visible}
                  titleCol={cols.titleCol}
                  position={position}
                  rowIndex={rowIndex}
                  query={view.query}
                  marks={marks}
                  onSelect={goTo}
                  onOpenCard={(p) => { goTo(p); setMode("card"); }}
                />
              )}
              {mode === "compare" && (
                <>
                  <CompareView
                    headers={headers}
                    rows={rows}
                    columns={cols.visible}
                    a={pin ?? undefined}
                    b={rowIndex}
                    onPinCurrent={() => setPin(rowIndex)}
                    onClear={() => { setPin(null); setMode("card"); }}
                    onPickA={() => {
                      const old = pin;
                      setPin(rowIndex);
                      if (old !== null) view.jumpToRow(old);
                    }}
                  />
                  <Pager position={position} total={total} onChange={goTo} onRandom={random} />
                </>
              )}
            </div>
          </div>
        </>
      )}

      {focus && (
        <button className="btn focus-exit" onClick={() => setFocus(false)}>Exit focus mode (Esc)</button>
      )}

      <StatsDialog open={dialog === "stats"} onClose={() => setDialog(null)} headers={headers} rows={rows} order={order} />
      <ShortcutsDialog open={dialog === "keys"} onClose={() => setDialog(null)} />
      <CommandPalette
        open={dialog === "jump"}
        onClose={() => setDialog(null)}
        headers={headers}
        rows={rows}
        titleCol={cols.titleCol}
        onPick={view.jumpToRow}
      />
    </main>
  );
}
