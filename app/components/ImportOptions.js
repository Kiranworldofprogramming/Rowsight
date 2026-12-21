"use client";

import { useEffect, useState } from "react";

const ENCODINGS = [
  ["utf-8", "UTF-8 (default)"],
  ["utf-16le", "UTF-16"],
  ["windows-1252", "Windows-1252"],
  ["iso-8859-1", "ISO-8859-1"],
];
const DELIMITERS = [
  ["auto", "Detect automatically"],
  [",", "Comma ,"],
  [";", "Semicolon ;"],
  ["\t", "Tab"],
  ["|", "Pipe |"],
];

const HAS_HEADER_ROW = new Set(["excel", "csv", "tsv"]);

/** Can be cleared while typing, and ignores the mouse wheel so it never changes by accident. */
function HeaderRowInput({ value, onChange }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <input
      type="number"
      min={1}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = parseInt(e.target.value, 10);
        if (n >= 1) onChange(n);
      }}
      onBlur={() => setText(String(value))}
      onWheel={(e) => e.currentTarget.blur()}
    />
  );
}

export default function ImportOptions({ format, value, onChange, onApply, applyLabel }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const showHeader = HAS_HEADER_ROW.has(format.key);
  const showDelimiter = format.key === "csv";
  const showEncoding = format.key !== "excel";

  return (
    <div className="opts">
      {showHeader && (
        <label>
          Header row
          <HeaderRowInput value={value.headerRow} onChange={(headerRow) => set({ headerRow })} />
          <small>Which row holds the column names.</small>
        </label>
      )}
      {showDelimiter && (
        <label>
          Separator
          <select value={value.delimiter} onChange={(e) => set({ delimiter: e.target.value })}>
            {DELIMITERS.map(([v, l]) => (
              <option key={l} value={v}>{l}</option>
            ))}
          </select>
        </label>
      )}
      {showEncoding && (
        <label>
          Text encoding
          <select value={value.encoding} onChange={(e) => set({ encoding: e.target.value })}>
            {ENCODINGS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <small>Change this if accented letters or symbols look wrong.</small>
        </label>
      )}
      {!showHeader && !showDelimiter && !showEncoding && <p className="muted">No options for this format.</p>}
      {onApply && (
        <button type="button" className="btn btn--primary" onClick={onApply}>
          {applyLabel || "Apply"}
        </button>
      )}
    </div>
  );
}
