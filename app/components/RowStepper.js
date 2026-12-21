"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const HINT = "Scroll up or down here to change the row";
const TIP_HALF = 170; // keeps the tip inside the window near the edges
const TRACKPAD_STEP = 50; // px of small trackpad movement that counts as one row

/** The "Go to row" counter: type a number, use − / +, or scroll the wheel over it (up = more, down = less). */
export default function RowStepper({ position, total, onChange }) {
  const box = useRef(null);
  const [tip, setTip] = useState(null); // { x, y } while the mouse is over the counter

  // The tip follows the mouse, but always stays above the number.
  const follow = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = box.current.getBoundingClientRect();
    setTip({
      x: Math.max(TIP_HALF, Math.min(window.innerWidth - TIP_HALF, e.clientX)),
      y: r.top - 10 - (r.bottom - e.clientY) * 0.4,
    });
  };

  // React's onWheel can't stop the page from scrolling, so listen directly.
  useEffect(() => {
    const el = box.current;
    let moved = 0;
    const onWheel = (e) => {
      if (e.ctrlKey || !e.deltaY) return; // Ctrl + wheel is browser zoom
      e.preventDefault();
      if (Math.sign(e.deltaY) !== Math.sign(moved)) moved = 0;
      moved += e.deltaY;
      if (e.deltaMode === 0 && Math.abs(moved) < TRACKPAD_STEP) return;
      const step = moved < 0 ? 1 : -1;
      moved = 0;
      onChange((i) => i + step);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [onChange]);

  return (
    <div className="jump">
      <label htmlFor="go-to-row">Go to row</label>
      <div className="stepper" ref={box} onPointerEnter={follow} onPointerMove={follow} onPointerLeave={() => setTip(null)}>
        <button type="button" onClick={() => onChange((i) => i - 1)} disabled={position <= 0} aria-label="One row back">−</button>
        <input
          id="go-to-row"
          aria-description={HINT}
          type="number"
          min={1}
          max={total}
          value={position + 1}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            if (!Number.isNaN(n)) onChange(n - 1);
          }}
        />
        <button type="button" onClick={() => onChange((i) => i + 1)} disabled={position >= total - 1} aria-label="One row forward">+</button>
      </div>
      {tip &&
        createPortal(
          <div className="tip" style={{ transform: `translate(${tip.x}px, ${tip.y}px)` }} aria-hidden="true">
            <div className="tip__body">
              <span className="tip__wheel" />
              {HINT}
            </div>
          </div>,
          document.body
        )}    </div>
  );
}
