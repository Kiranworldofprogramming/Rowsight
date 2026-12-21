"use client";

import { useState } from "react";

export default function PasteLoader({ format, onText, onUrl, busy }) {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");

  return (
    <div className="paste">
      <label className="paste__block">
        Paste {format.label} text
        <textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Paste the contents of ${format.article} ${format.label} file here`}
          spellCheck={false}
        />
      </label>
      <button type="button" className="btn" disabled={busy || !text.trim()} onClick={() => onText(text)}>
        Open pasted data
      </button>

      <label className="paste__block">
        Or load from a link
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/data.csv"
        />
        <small>The website has to allow other pages to download it. Many public data files and raw GitHub links do.</small>
      </label>
      <button type="button" className="btn" disabled={busy || !url.trim()} onClick={() => onUrl(url)}>
        Load from link
      </button>
    </div>
  );
}
