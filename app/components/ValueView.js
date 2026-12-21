"use client";

import { classify, splitHighlight } from "../lib/values";

function Marked({ text, query }) {
  return splitHighlight(text, query).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>));
}

/** Shows one cell. Links, images, code, numbers and dates get their own look. */
export default function ValueView({ value, query, raw = false }) {
  const v = String(value ?? "");
  const c = raw ? { type: "text" } : classify(v);

  switch (c.type) {
    case "empty":
      return null;
    case "code":
      return (
        <pre className="code" tabIndex={0}>
          <code><Marked text={c.text} query={query} /></code>
        </pre>
      );
    case "multiline":
      return <div className="multiline"><Marked text={v} query={query} /></div>;
    case "image":
      return (
        <a className="img-link" href={c.url} target="_blank" rel="noopener noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.url} alt="" loading="lazy" referrerPolicy="no-referrer" />
          <span><Marked text={c.url} query={query} /></span>
        </a>
      );
    case "url":
    case "email":
      return (
        <a href={c.url} target="_blank" rel="noopener noreferrer">
          <Marked text={v.trim()} query={query} />
        </a>
      );
    case "number":
      return <span className="num" title={v}><Marked text={c.text} query={query} /></span>;
    case "date":
      return <span title={v}><Marked text={c.text} query={query} /></span>;
    default:
      return <Marked text={v} query={query} />;
  }
}
