"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { computeOrder, isActiveFilter, newSeed } from "../lib/view";
import { readJSON, writeJSON } from "../lib/storage";

/**
 * Decides which rows are visible (filters, search, status), in what order (sort or shuffle),
 * and which one is current. The current row is remembered by its ORIGINAL number so it stays
 * selected when filters or sorting change.
 */
export default function useRowView({ rows, storageKey, marks }) {
  const posKey = `rbr:pos:${storageKey}`;
  const [filters, setFilters] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(null);
  const [status, setStatus] = useState("all");
  const [shuffleSeed, setShuffleSeed] = useState(null);
  const [autoplay, setAutoplay] = useState(0); // seconds, 0 = off
  const [rowIndex, setRowIndex] = useState(() => {
    const saved = readJSON(posKey, 0);
    return Number.isInteger(saved) && saved >= 0 && saved < rows.length ? saved : 0;
  });

  const order = useMemo(
    () =>
      computeOrder({ rows, filters, query, sort, shuffleSeed, status, marks: status === "all" ? null : marks }),
    [rows, filters, query, sort, shuffleSeed, status, marks]
  );
  const posMap = useMemo(() => {
    const m = new Map();
    order.forEach((r, p) => m.set(r, p));
    return m;
  }, [order]);

  const lastPos = useRef(0);
  const positionRef = useRef(0);
  const found = posMap.get(rowIndex);
  // If the current row dropped out of the view (e.g. it was just marked reviewed), stay at the same place.
  const position = order.length === 0 ? 0 : found !== undefined ? found : Math.min(lastPos.current, order.length - 1);
  const currentRow = order.length ? order[position] : undefined;
  lastPos.current = position;
  positionRef.current = position;

  useEffect(() => {
    if (currentRow !== undefined && currentRow !== rowIndex) setRowIndex(currentRow);
  }, [currentRow, rowIndex]);

  useEffect(() => {
    if (currentRow !== undefined) writeJSON(posKey, currentRow);
  }, [currentRow, posKey]);

  const goTo = useCallback(
    (n) => {
      const target = typeof n === "function" ? n(positionRef.current) : n;
      const clamped = Math.min(Math.max(target, 0), Math.max(order.length - 1, 0));
      if (order[clamped] !== undefined) {
        positionRef.current = clamped;
        setRowIndex(order[clamped]);
      }
    },
    [order]
  );

  const clearAll = useCallback(() => {
    setFilters([]);
    setQuery("");
    setStatus("all");
  }, []);

  /** Jump to a row by its original number, even if the current filters would hide it. */
  const jumpToRow = useCallback(
    (orig) => {
      if (!posMap.has(orig)) clearAll();
      setRowIndex(orig);
    },
    [posMap, clearAll]
  );

  const random = useCallback(() => {
    const n = order.length;
    if (n < 2) return;
    let p;
    do p = Math.floor(Math.random() * n);
    while (p === positionRef.current);
    goTo(p);
  }, [order, goTo]);

  const applySort = useCallback((next) => {
    setSort(next);
    if (next) setShuffleSeed(null);
  }, []);

  const toggleSort = useCallback((col) => {
    setShuffleSeed(null);
    setSort((s) => (!s || s.col !== col ? { col, dir: "asc" } : s.dir === "asc" ? { col, dir: "desc" } : null));
  }, []);

  const toggleShuffle = useCallback(() => setShuffleSeed((s) => (s === null ? newSeed() : null)), []);
  const reshuffle = useCallback(() => setShuffleSeed(newSeed()), []);

  // Auto-advance: moves forward on a timer and stops at the last row.
  useEffect(() => {
    if (!autoplay || order.length < 2) return;
    const t = setInterval(() => {
      if (positionRef.current >= order.length - 1) setAutoplay(0);
      else goTo(positionRef.current + 1);
    }, autoplay * 1000);
    return () => clearInterval(t);
  }, [autoplay, order.length, goTo]);

  const activeCount = filters.filter(isActiveFilter).length + (query.trim() ? 1 : 0) + (status !== "all" ? 1 : 0);

  return {
    order,
    position,
    rowIndex: currentRow, // original row number of the current row (undefined when nothing matches)
    total: order.length,
    goTo,
    jumpToRow,
    random,
    filters,
    setFilters,
    query,
    setQuery,
    sort,
    applySort,
    toggleSort,
    status,
    setStatus,
    shuffleOn: shuffleSeed !== null,
    toggleShuffle,
    reshuffle,
    autoplay,
    setAutoplay,
    clearAll,
    activeCount,
    sortActive: Boolean(sort) && shuffleSeed === null,
  };
}
