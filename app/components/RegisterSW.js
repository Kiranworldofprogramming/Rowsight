"use client";

import { useEffect } from "react";

// Only in the built app: during `npm run dev` a service worker would serve stale files.
export default function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}
