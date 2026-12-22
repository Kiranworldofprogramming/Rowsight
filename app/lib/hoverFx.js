// Hover effects shared by the card fields and the list rows: a tilt towards the mouse,
// a light and shadow that follow it, and a water ripple where the mouse comes in.
// The look is in CSS; these only set --tx, --ty, --sx, --mx, --my and add the ripple.

const MAX_TILT = 10; // degrees, left and right; up and down is a bit less

/** Tilts a field towards the mouse and moves its light and shadow. */
export function tilt(e) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--tx", `${((x - 0.5) * MAX_TILT).toFixed(2)}deg`);
  el.style.setProperty("--ty", `${((0.5 - y) * MAX_TILT * 0.7).toFixed(2)}deg`);
  el.style.setProperty("--sx", `${((0.5 - x) * 24).toFixed(1)}px`);
  el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
  el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
}

/** A water ripple that spreads out from where the mouse came in. */
export function ripple(e) {
  if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const drop = document.createElement("span");
  drop.className = "ripple";
  drop.style.left = `${e.clientX - r.left}px`;
  drop.style.top = `${e.clientY - r.top}px`;
  setTimeout(() => drop.remove(), 1000); // the ripple animation lasts 0.9s
  el.appendChild(drop);
  tilt(e);
}

export function untilt(e) {
  for (const p of ["--tx", "--ty", "--sx"]) e.currentTarget.style.removeProperty(p);
}
