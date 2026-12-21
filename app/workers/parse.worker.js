import { parseInput } from "../lib/parsers";

// Parses big files off the main thread so the page stays responsive.
self.onmessage = (e) => {
  const { id, formatKey, buffer, options } = e.data;
  try {
    const sheets = parseInput(formatKey, new Uint8Array(buffer), options);
    self.postMessage({ id, ok: true, sheets });
  } catch (err) {
    self.postMessage({ id, ok: false, error: (err && err.message) || String(err) });
  }
};
