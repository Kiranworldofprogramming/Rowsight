import * as XLSX from "xlsx";

/** Make header names unique so they can be used as JSON keys. */
export function uniqueKeys(headers) {
  const seen = new Map();
  return headers.map((h) => {
    const n = seen.get(h) || 0;
    seen.set(h, n + 1);
    return n ? `${h}_${n + 1}` : h;
  });
}

/**
 * Picks the rows and columns to export.
 * scope: "view" = the rows currently shown (filtered, sorted); "all" = every row.
 */
export function buildTable({ headers, rows, order, visible, scope = "view", onlyVisible = false }) {
  const cols = onlyVisible ? visible : headers.map((_, i) => i);
  const idx = scope === "view" ? order : rows.map((_, i) => i);
  return {
    headers: cols.map((c) => headers[c]),
    rows: idx.map((i) => cols.map((c) => rows[i][c] ?? "")),
  };
}

const csvCell = (v) => (/[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

// The byte-order mark makes Excel open UTF-8 files with the right characters.
export const toCsv = ({ headers, rows }) =>
  "\uFEFF" + [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";

export function toJson({ headers, rows }) {
  const keys = uniqueKeys(headers);
  return JSON.stringify(rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i]]))), null, 2);
}

export function toXlsx({ headers, rows }) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headers, ...rows]), "Data");
  return XLSX.write(wb, { type: "array", bookType: "xlsx" });
}

export const EXPORT_FORMATS = {
  csv: { label: "CSV", ext: "csv", mime: "text/csv;charset=utf-8", build: toCsv },
  json: { label: "JSON", ext: "json", mime: "application/json", build: toJson },
  xlsx: {
    label: "Excel (.xlsx)",
    ext: "xlsx",
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    build: toXlsx,
  },
};

export function download(name, data, mime) {
  const url = URL.createObjectURL(new Blob([data], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
