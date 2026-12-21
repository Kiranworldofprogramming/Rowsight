"use client";

import { useSyncExternalStore } from "react";
import { getPrefs, getServerPrefs, setPrefs, subscribe } from "../lib/prefs";

export default function usePrefs() {
  const prefs = useSyncExternalStore(subscribe, getPrefs, getServerPrefs);
  return [prefs, setPrefs];
}
