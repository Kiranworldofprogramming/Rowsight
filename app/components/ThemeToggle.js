"use client";

import usePrefs from "../hooks/usePrefs";

const NEXT = { system: "light", light: "dark", dark: "system" };
const LABEL = { system: "Auto", light: "Light", dark: "Dark" };
const ICON = { system: "◐", light: "☀", dark: "☾" };

export default function ThemeToggle({ className = "" }) {
  const [prefs, setPrefs] = usePrefs();
  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={() => setPrefs({ theme: NEXT[prefs.theme] })}
      title={`Theme: ${LABEL[prefs.theme]}. Click to change.`}
      aria-label={`Theme: ${LABEL[prefs.theme]}. Click to change.`}
    >
      <span aria-hidden="true">{ICON[prefs.theme]}</span> {LABEL[prefs.theme]}
    </button>
  );
}
