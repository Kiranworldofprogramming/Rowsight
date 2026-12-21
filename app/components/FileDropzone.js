"use client";

import { useState } from "react";

export default function FileDropzone({ format, onFile, error, loading }) {
  const [dragging, setDragging] = useState(false);

  if (loading) {
    const known = typeof loading.progress === "number";
    return (
      <div className="loading" role="status" aria-live="polite">
        <p>
          {loading.stage}
          {known ? ` ${Math.round(loading.progress * 100)}%` : "…"}
        </p>
        <div className={`loading__bar ${known ? "" : "loading__bar--busy"}`}>
          <span style={known ? { width: `${loading.progress * 100}%` } : undefined} />
        </div>
      </div>
    );
  }

  return (
    <>
      <label
        className={`drop ${dragging ? "drop--active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          onFile(e.dataTransfer.files?.[0]);
        }}
      >
        <input
          type="file"
          accept={format.extensions.join(",")}
          onChange={(e) => {
            onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <svg className="drop__icon" viewBox="0 0 24 24" width="36" height="36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16V4" />
          <path d="m7 9 5-5 5 5" />
          <path d="M5 20h14" />
        </svg>
        <span className="drop__main">Drop {format.article} {format.label} file here, or tap to choose one</span>
        <span className="drop__sub">{format.extensions.join(", ")}. {format.hint}</span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
