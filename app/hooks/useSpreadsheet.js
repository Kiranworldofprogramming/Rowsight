"use client";

import { useCallback, useRef, useState } from "react";
import { DEFAULT_OPTIONS } from "../lib/parsers";
import { fetchBytes, parseBytes, readFileBytes } from "../lib/loader";

export default function useSpreadsheet(format) {
  const [fileName, setFileName] = useState("");
  const [sheets, setSheets] = useState(null); // { [name]: { headers, rows } }
  const [sheetName, setSheetName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(null); // { stage, progress } | null
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [headerRow, setHeaderRow] = useState(1); // the header row the open file was actually read with
  const source = useRef(null); // { name, bytes } so we can re-import with other options

  const run = useCallback(
    async (name, bytes, opts) => {
      setLoading({ stage: "Parsing", progress: null });
      try {
        const parsed = await parseBytes(format.key, bytes, opts);
        const names = Object.keys(parsed);
        if (!names.length) throw new Error("no data found");
        source.current = { name, bytes };
        setSheets(parsed);
        setFileName(name);
        setHeaderRow(opts.headerRow);
        setSheetName((prev) => (names.includes(prev) ? prev : names[0]));
        setError("");
      } catch (err) {
        setError(`That file couldn't be read: ${err?.message || "unknown error"}`);
      } finally {
        setLoading(null);
      }
    },
    [format]
  );

  const loadFile = useCallback(
    async (file) => {
      if (!file) return;
      setError("");
      const lower = file.name.toLowerCase();
      if (!format.extensions.some((ext) => lower.endsWith(ext))) {
        setError(`Choose ${format.article} ${format.label} file (${format.extensions.join(", ")}).`);
        return;
      }
      try {
        setLoading({ stage: "Reading", progress: 0 });
        const bytes = await readFileBytes(file, (p) => setLoading({ stage: "Reading", progress: p }));
        await run(file.name, bytes, options);
      } catch (err) {
        setLoading(null);
        setError(`That file couldn't be read: ${err?.message || "unknown error"}`);
      }
    },
    [format, options, run]
  );

  const loadText = useCallback(
    async (text) => {
      setError("");
      if (!text.trim()) {
        setError("Paste some data first.");
        return;
      }
      const name = `pasted-data${format.extensions[0]}`;
      await run(name, new TextEncoder().encode(text), options);
    },
    [format, options, run]
  );

  const loadUrl = useCallback(
    async (rawUrl) => {
      setError("");
      let url;
      try {
        url = new URL(rawUrl.trim());
        if (!/^https?:$/.test(url.protocol)) throw new Error("bad protocol");
      } catch {
        setError("Enter a full link that starts with http:// or https://");
        return;
      }
      try {
        setLoading({ stage: "Downloading", progress: 0 });
        const bytes = await fetchBytes(url.href, (p) => setLoading({ stage: "Downloading", progress: p }));
        const last = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "");
        await run(last || url.hostname, bytes, options);
      } catch (err) {
        setLoading(null);
        setError(`That link couldn't be loaded: ${err?.message || "unknown error"}`);
      }
    },
    [options, run]
  );

  /** Parse the same file again with different import options. */
  const reimport = useCallback(
    async (next) => {
      setOptions(next);
      if (source.current) await run(source.current.name, source.current.bytes, next);
    },
    [run]
  );

  const changeSheet = useCallback((name) => setSheetName(name), []);

  const reset = useCallback(() => {
    source.current = null;
    setSheets(null);
    setFileName("");
    setSheetName("");
    setError("");
    setLoading(null);
    setOptions(DEFAULT_OPTIONS); // one file's import options should not affect the next file
  }, []);

  const current = sheets ? sheets[sheetName] : null;

  return {
    fileName,
    isLoaded: Boolean(sheets),
    sheetNames: sheets ? Object.keys(sheets) : [],
    sheetName,
    headers: current ? current.headers : [],
    rows: current ? current.rows : [],
    error,
    loading,
    options,
    headerRow,
    setOptions,
    loadFile,
    loadText,
    loadUrl,
    reimport,
    canReimport: true,
    changeSheet,
    reset,
  };
}
