"use client";

import { useEffect, useRef } from "react";

/** A modal window built on the native <dialog> element (handles focus, Escape and the backdrop). */
export default function Dialog({ open, onClose, title, wide = false, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`dlg ${wide ? "dlg--wide" : ""}`}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className="dlg__body">
          <div className="dlg__head">
            <h2>{title}</h2>
            <button type="button" className="btn btn--ghost" onClick={onClose} aria-label="Close">✕</button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
