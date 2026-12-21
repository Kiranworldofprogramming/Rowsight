"use client";

import { useEffect, useId, useRef, useState } from "react";

/** A button that opens a small panel. Closes on outside click or Escape. */
export default function Popover({ label, badge, title, align = "left", children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="pop" ref={ref}>
      <button
        type="button"
        className={`btn btn--ghost pop__btn ${open ? "is-open" : ""}`}
        aria-expanded={open}
        aria-controls={id}
        title={title}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
        {badge ? <span className="pop__badge">{badge}</span> : null}
        <span className="pop__caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div id={id} className={`pop__panel pop__panel--${align}`}>
          {typeof children === "function" ? children(() => setOpen(false)) : children}
        </div>
      )}
    </div>
  );
}
