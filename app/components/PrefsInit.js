"use client";

import { useEffect } from "react";
import { applyPrefs } from "../lib/prefs";

// Applies the saved theme, text size and density once the page is running.
export default function PrefsInit() {
  useEffect(() => applyPrefs(), []);
  return null;
}
