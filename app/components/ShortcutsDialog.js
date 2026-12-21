"use client";

import Dialog from "./Dialog";

const KEYS = [
  ["← →", "Previous / next row"],
  ["Home  End", "First / last row"],
  ["X", "Random row"],
  ["R", "Mark the row reviewed"],
  ["B", "Star the row"],
  ["S", "Show or hide the list"],
  ["F", "Focus mode (hide everything but the row)"],
  ["P", "Print the row"],
  ["/", "Search every column"],
  ["Ctrl + K", "Jump to any row by its text"],
  ["1  2  3  4", "Card, table, compare or list view"],
  ["?", "This list"],
  ["Esc", "Close a window or leave focus mode"],
];

export default function ShortcutsDialog({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} title="Keyboard shortcuts">
      <ul className="keys">
        {KEYS.map(([k, d]) => (
          <li key={k}>
            <span>{k.split("  ").map((x) => <kbd key={x}>{x}</kbd>)}</span>
            <span>{d}</span>
          </li>
        ))}
      </ul>
      <p className="muted pop__small">Shortcuts pause while you are typing in a box.</p>
    </Dialog>
  );
}
