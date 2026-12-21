import { canUseWorker, parseInput } from "./parsers";

let worker = null;
let seq = 0;
const pending = new Map();

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("../workers/parse.worker.js", import.meta.url));
  worker.onmessage = (e) => {
    const { id, ok, sheets, error } = e.data;
    const p = pending.get(id);
    if (!p) return;
    pending.delete(id);
    if (ok) p.resolve(sheets);
    else p.reject(new Error(error));
  };
  worker.onerror = (e) => {
    e.preventDefault?.();
    for (const p of pending.values()) p.reject(new Error("worker failed"));
    pending.clear();
    worker = null;
  };
  return worker;
}

/** Parse in a background worker when possible, otherwise on the main thread. */
export async function parseBytes(formatKey, bytes, options) {
  if (canUseWorker(formatKey) && typeof Worker !== "undefined") {
    try {
      return await new Promise((resolve, reject) => {
        const id = ++seq;
        pending.set(id, { resolve, reject });
        const copy = bytes.slice(); // keep the original so the file can be re-imported
        getWorker().postMessage({ id, formatKey, buffer: copy.buffer, options }, [copy.buffer]);
      });
    } catch (err) {
      if (err.message !== "worker failed") throw err;
    }
  }
  return parseInput(formatKey, bytes, options);
}

async function readStream(stream, total, onProgress) {
  const reader = stream.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    if (total) onProgress?.(Math.min(1, got / total));
  }
  const out = new Uint8Array(got);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export async function readFileBytes(file, onProgress) {
  if (!file.stream || file.size < 1_000_000) return new Uint8Array(await file.arrayBuffer());
  return readStream(file.stream(), file.size, onProgress);
}

export async function fetchBytes(url, onProgress) {
  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new Error("the link couldn't be downloaded (the website may not allow other sites to read it)");
  }
  if (!res.ok) throw new Error(`the server answered ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  if (!res.body) return new Uint8Array(await res.arrayBuffer());
  return readStream(res.body, total, onProgress);
}
