import * as XLSX from "xlsx";
import { parse as parseYamlText } from "yaml";

// Every parser takes raw bytes and returns { [sheetName]: { headers: string[], rows: string[][] } }

export const DEFAULT_OPTIONS = { headerRow: 1, delimiter: "auto", encoding: "utf-8" };

const cell = (v) =>
  v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
const isPlain = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const toBytes = (b) => (b instanceof Uint8Array ? b : new Uint8Array(b));

export function decodeBytes(bytes, encoding = "utf-8") {
  let text;
  try {
    text = new TextDecoder(encoding).decode(toBytes(bytes));
  } catch {
    text = new TextDecoder("utf-8").decode(toBytes(bytes));
  }
  return text.replace(/^\uFEFF/, "");
}

/** Array of arrays (first row = headers) → { headers, rows } */
function fromMatrix(matrix, headerRow = 1) {
  const start = Math.max(0, (Number(headerRow) || 1) - 1);
  const [head = [], ...body] = matrix.slice(start);
  let width = head.length;
  for (const r of body) if (r.length > width) width = r.length;
  const headers = Array.from({ length: width }, (_, i) => cell(head[i]).trim() || `Column ${i + 1}`);
  const rows = body
    .map((r) => headers.map((_, i) => cell(r[i])))
    .filter((r) => r.some((c) => c.trim() !== ""));
  return { headers, rows };
}

/** Array of plain objects → { headers, rows } (headers = union of all keys) */
function fromObjects(list) {
  const headers = [];
  const seen = new Set();
  for (const item of list)
    for (const k of Object.keys(item)) if (!seen.has(k)) { seen.add(k); headers.push(k); }
  return { headers, rows: list.map((item) => headers.map((h) => cell(item[h]))) };
}

function fromList(list) {
  if (list.length && list.every(isPlain)) return fromObjects(list);
  if (list.length && list.every(Array.isArray)) return fromMatrix([[], ...list]);
  return { headers: ["value"], rows: list.map((v) => [cell(v)]) };
}

/** Any parsed JSON / YAML value → sheets */
function shapeData(data) {
  // { "response": { "items": [...] } } → step into single-key wrappers
  for (let d = 0; d < 5 && isPlain(data); d++) {
    const values = Object.values(data);
    if (values.length === 1 && isPlain(values[0])) data = values[0];
    else break;
  }

  if (Array.isArray(data)) return { Data: fromList(data) };

  if (isPlain(data)) {
    // Each top-level array becomes its own sheet
    const lists = Object.entries(data).filter(([, v]) => Array.isArray(v) && v.length);
    if (lists.length) return Object.fromEntries(lists.map(([k, v]) => [k, fromList(v)]));

    // { "a": {...}, "b": {...} } → one row per key
    const entries = Object.entries(data);
    if (entries.length > 1 && entries.every(([, v]) => isPlain(v))) {
      const t = fromObjects(entries.map(([, v]) => v));
      return {
        Data: { headers: ["key", ...t.headers], rows: t.rows.map((r, i) => [entries[i][0], ...r]) },
      };
    }
    return { Data: fromObjects([data]) };
  }
  return { Data: { headers: ["value"], rows: [[cell(data)]] } };
}

// ---------- Excel / ODS ----------
function parseExcel(bytes, options) {
  const wb = XLSX.read(toBytes(bytes), { type: "array", cellDates: true });
  const out = {};
  for (const name of wb.SheetNames) {
    const data = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: "", raw: false });
    out[name] = fromMatrix(data, options.headerRow);
  }
  return out;
}

// ---------- CSV / TSV ----------
function parseDelimited(text, delimiter, quoted = true) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += ch;
    } else if (quoted && ch === '"') inQuotes = true;
    else if (ch === delimiter) { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += ch;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

export function detectDelimiter(text) {
  const firstLine = text.split(/\r?\n/, 1)[0] || "";
  let best = ",";
  let bestCount = -1;
  for (const d of [",", ";", "\t", "|"]) {
    const n = firstLine.split(d).length - 1;
    if (n > bestCount) { best = d; bestCount = n; }
  }
  return best;
}

function parseCsv(bytes, options) {
  const text = decodeBytes(bytes, options.encoding);
  const delimiter = options.delimiter && options.delimiter !== "auto" ? options.delimiter : detectDelimiter(text);
  return { Data: fromMatrix(parseDelimited(text, delimiter), options.headerRow) };
}

function parseTsv(bytes, options) {
  return { Data: fromMatrix(parseDelimited(decodeBytes(bytes, options.encoding), "\t", false), options.headerRow) };
}

// ---------- JSON / JSON Lines / YAML ----------
function parseJson(bytes, options) {
  let data;
  try {
    data = JSON.parse(decodeBytes(bytes, options.encoding));
  } catch (e) {
    throw new Error(`invalid JSON (${e.message})`);
  }
  return shapeData(data);
}

function parseJsonl(bytes, options) {
  const list = [];
  decodeBytes(bytes, options.encoding)
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (!line.trim()) return;
      try {
        list.push(JSON.parse(line));
      } catch {
        throw new Error(`line ${i + 1} is not valid JSON`);
      }
    });
  if (!list.length) throw new Error("no records found");
  return { Data: fromList(list) };
}

function parseYaml(bytes, options) {
  let data;
  try {
    data = parseYamlText(decodeBytes(bytes, options.encoding));
  } catch (e) {
    throw new Error(`invalid YAML (${String(e.message).split("\n")[0]})`);
  }
  if (data === null || data === undefined) throw new Error("the file is empty");
  return shapeData(data);
}

// ---------- Markdown tables ----------
function parseMarkdown(bytes, options) {
  const lines = decodeBytes(bytes, options.encoding).split(/\r?\n/);
  const splitRow = (line) => {
    let s = line.trim();
    if (s.startsWith("|")) s = s.slice(1);
    if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);
    return s.split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));
  };
  const isSeparator = (line) =>
    line.includes("-") && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(line);

  const tables = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (lines[i].includes("|") && isSeparator(lines[i + 1])) {
      const matrix = [splitRow(lines[i])];
      let j = i + 2;
      while (j < lines.length && lines[j].trim() && lines[j].includes("|")) {
        matrix.push(splitRow(lines[j]));
        j++;
      }
      tables.push(matrix);
      i = j;
    }
  }
  if (!tables.length) throw new Error("no tables found (expected rows written like | a | b |)");
  const out = {};
  tables.forEach((m, n) => {
    out[tables.length === 1 ? "Table" : `Table ${n + 1}`] = fromMatrix(m);
  });
  return out;
}

// ---------- XML (needs DOMParser, so it runs on the main thread) ----------
function parseXml(bytes, options) {
  const doc = new DOMParser().parseFromString(decodeBytes(bytes, options.encoding), "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("this isn't valid XML.");

  const kids = (el) => Array.from(el.children);
  const sameTag = (els) => els.length > 1 && els.every((e) => e.tagName === els[0].tagName);

  // Step into wrappers like <response><items><item/><item/></items></response>
  let container = doc.documentElement;
  for (let d = 0; d < 5; d++) {
    const k = kids(container);
    if (k.length === 1 && sameTag(kids(k[0]))) container = k[0];
    else break;
  }

  let records = kids(container);
  if (!records.length) records = [container];

  const headers = [];
  const seen = new Set();
  const add = (k) => { if (!seen.has(k)) { seen.add(k); headers.push(k); } };

  const objs = records.map((rec) => {
    const o = {};
    for (const a of Array.from(rec.attributes)) { o[`@${a.name}`] = a.value; add(`@${a.name}`); }
    const children = kids(rec);
    if (children.length) {
      for (const c of children) {
        const val = c.textContent.trim();
        o[c.tagName] = c.tagName in o ? `${o[c.tagName]}, ${val}` : val;
        add(c.tagName);
      }
    } else {
      o.value = rec.textContent.trim();
      add("value");
    }
    return o;
  });

  return { [container.tagName]: { headers, rows: objs.map((o) => headers.map((h) => o[h] ?? "")) } };
}

const parsers = {
  excel: parseExcel,
  csv: parseCsv,
  tsv: parseTsv,
  json: parseJson,
  jsonl: parseJsonl,
  yaml: parseYaml,
  markdown: parseMarkdown,
  xml: parseXml,
};

/** Formats that can be parsed in a Web Worker (XML needs DOMParser). */
export const canUseWorker = (formatKey) => formatKey !== "xml";

export function parseInput(formatKey, bytes, options = {}) {
  const parser = parsers[formatKey];
  if (!parser) throw new Error(`unknown format "${formatKey}"`);
  return parser(bytes, { ...DEFAULT_OPTIONS, ...options });
}
